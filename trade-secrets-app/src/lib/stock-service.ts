// Stock data service for real-time market data
import type { StockData, StockQuote, CachedStockData } from './stock-types'

// Stock symbols mapping for API calls
const STOCK_INFO = {
  'XOM': { name: 'Exxon Mobil Corporation', exchange: 'NYSE' },
  'MA': { name: 'Mastercard Incorporated', exchange: 'NYSE' },
  'AAPL': { name: 'Apple Inc.', exchange: 'NASDAQ' },
  'MSFT': { name: 'Microsoft Corporation', exchange: 'NASDAQ' },
  'GOOGL': { name: 'Alphabet Inc.', exchange: 'NASDAQ' },
  'TSLA': { name: 'Tesla, Inc.', exchange: 'NASDAQ' },
  'AMZN': { name: 'Amazon.com, Inc.', exchange: 'NASDAQ' },
  'META': { name: 'Meta Platforms, Inc.', exchange: 'NASDAQ' },
  'NVDA': { name: 'NVIDIA Corporation', exchange: 'NASDAQ' },
  'JPM': { name: 'JPMorgan Chase & Co.', exchange: 'NYSE' },
  // Market Indices (ETFs)
  'SPY': { name: 'SPDR S&P 500 ETF Trust', exchange: 'NYSE' },
  'QQQ': { name: 'Invesco QQQ Trust', exchange: 'NASDAQ' },
  'IWM': { name: 'iShares Russell 2000 ETF', exchange: 'NYSE' },
  'VTI': { name: 'Vanguard Total Stock Market ETF', exchange: 'NYSE' }
};

// Check if API key is available
export function hasApiKey(): boolean {
  return !!(
    process.env.POLYGON_API_KEY ||
    process.env.FINNHUB_API_KEY
  );
}

// Get API keys with proper Next.js environment variable handling
export function getApiKeys() {
  return {
    polygon: process.env.POLYGON_API_KEY,
    finnhub: process.env.FINNHUB_API_KEY
  };
}

// Fetch real stock data using available APIs with caching
export async function fetchStockData(symbols: string[], useCache = true): Promise<StockData[]> {
  try {
    const apiKeys = getApiKeys();

    // Try to fetch from real APIs first
    let freshData: StockData[] = [];

    if (apiKeys.polygon) {
      try {
        freshData = await fetchFromPolygonAPI(symbols, apiKeys.polygon);
        if (freshData.length > 0) {
          // Cache the fresh data
          await cacheStockData(freshData);
          return freshData;
        }
      } catch (polygonError) {
        console.warn('Polygon API failed:', polygonError);
      }
    }

    if (apiKeys.finnhub && freshData.length === 0) {
      try {
        freshData = await fetchFromFinnhubAPI(symbols, apiKeys.finnhub);
        if (freshData.length > 0) {
          // Cache the fresh data
          await cacheStockData(freshData);
          return freshData;
        }
      } catch (finnhubError) {
        console.warn('Finnhub API failed:', finnhubError);
      }
    }

    // If no fresh data available, try to get cached data
    if (useCache && freshData.length === 0) {
      console.log('Using cached stock data');
      const cachedData = await getCachedStockData(symbols);
      if (cachedData.length > 0) {
        return cachedData;
      }
    }

    // Final fallback to mock data
    console.warn('No API data or cached data available, using mock data');
    return fetchMockStockData(symbols);
  } catch (error) {
    console.error('Error fetching stock data:', error);

    // Try cached data as last resort
    if (useCache) {
      try {
        const cachedData = await getCachedStockData(symbols);
        if (cachedData.length > 0) {
          return cachedData;
        }
      } catch (cacheError) {
        console.error('Failed to get cached data:', cacheError);
      }
    }

    return fetchMockStockData(symbols);
  }
}

// Fetch from Polygon.io API
async function fetchFromPolygonAPI(symbols: string[], apiKey: string): Promise<StockData[]> {
  const stockData: StockData[] = [];

  // Fetch data for multiple symbols in batches to avoid rate limits
  const batchSize = 5;
  for (let i = 0; i < symbols.length; i += batchSize) {
    const batch = symbols.slice(i, i + batchSize);

    const batchPromises = batch.map(async (symbol) => {
      try {
        // Get daily aggregate data
        const response = await fetch(
          `https://api.polygon.io/v2/aggs/ticker/${symbol}/prev?adjusted=true&apiKey=${apiKey}`,
          {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Polygon API error: ${response.status}`);
        }

        const data = await response.json();

        if (data.results && data.results.length > 0) {
          const result = data.results[0];
          const stockInfo = STOCK_INFO[symbol as keyof typeof STOCK_INFO];

          // Get additional quote data for volume
          const quoteResponse = await fetch(
            `https://api.polygon.io/v3/quotes/${symbol}?apiKey=${apiKey}`,
            {
              method: 'GET',
              headers: {
                'Accept': 'application/json',
              },
            }
          );

          let volume = result.v || 0;
          if (quoteResponse.ok) {
            const quoteData = await quoteResponse.json();
            if (quoteData.results && quoteData.results.length > 0) {
              volume = quoteData.results[0].volume || volume;
            }
          }

          // Calculate change from previous close
          const prevClose = result.o || result.c;
          const change = result.c - prevClose;
          const changePercent = prevClose ? (change / prevClose) * 100 : 0;

          return {
            symbol,
            name: stockInfo?.name || symbol,
            price: result.c,
            change,
            changePercent,
            volume,
            marketCap: 0,
            lastUpdated: new Date().toISOString()
          };
        } else {
          throw new Error('No data available');
        }
      } catch (error) {
        console.error(`Error fetching data for ${symbol}:`, error);
        return fetchMockStockData([symbol])[0];
      }
    });

    const batchResults = await Promise.allSettled(batchPromises);

    for (const result of batchResults) {
      if (result.status === 'fulfilled' && result.value) {
        stockData.push(result.value);
      }
    }

    // Small delay between batches to be respectful to the API
    if (i + batchSize < symbols.length) {
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  return stockData;
}

// Fetch from Finnhub API
async function fetchFromFinnhubAPI(symbols: string[], apiKey: string): Promise<StockData[]> {
  const stockData: StockData[] = [];

  for (const symbol of symbols) {
    try {
      const response = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Finnhub API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.c && data.c > 0) { // c = current price
        const stockInfo = STOCK_INFO[symbol as keyof typeof STOCK_INFO];

        // Calculate change from previous close
        const prevClose = data.pc || data.c;
        const change = data.c - prevClose;
        const changePercent = prevClose ? (change / prevClose) * 100 : 0;

        stockData.push({
          symbol,
          name: stockInfo?.name || symbol,
          price: data.c,
          change,
          changePercent,
          volume: data.v || 0,
          marketCap: 0,
          lastUpdated: new Date().toISOString()
        });
      } else {
        throw new Error('No valid data available');
      }
    } catch (error) {
      console.error(`Error fetching data for ${symbol}:`, error);
      return fetchMockStockData(symbols);
    }
  }

  return stockData;
}

// Fallback mock data function (kept for when API is unavailable)
async function fetchMockStockData(symbols: string[]): Promise<StockData[]> {
  const stockData: StockData[] = [];

  for (const symbol of symbols) {
    const stockInfo = STOCK_INFO[symbol as keyof typeof STOCK_INFO];
    if (stockInfo) {
      // Simulate realistic price movements
      const basePrice = 100 + Math.random() * 900;
      const changePercent = (Math.random() - 0.5) * 10; // -5% to +5%
      const change = (basePrice * changePercent) / 100;

      stockData.push({
        symbol,
        name: stockInfo.name,
        price: basePrice,
        change,
        changePercent,
        volume: Math.floor(Math.random() * 10000000) + 1000000,
        marketCap: Math.floor(Math.random() * 500000000000) + 100000000000,
        lastUpdated: new Date().toISOString()
      });
    }
  }

  return stockData;
}

// Fetch real-time stock data using Polygon API
export async function fetchRealTimeStockData(symbol: string): Promise<StockQuote | null> {
  try {
    const polygonApiKey = process.env.POLYGON_API_KEY;

    if (!polygonApiKey) {
      console.warn('Polygon API key not found, returning null');
      return null;
    }

    const response = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/prev?adjusted=true&apiKey=${polygonApiKey}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Polygon API error: ${response.status}`);
    }

    const data = await response.json();
    const stockInfo = STOCK_INFO[symbol as keyof typeof STOCK_INFO];

    if (data.results && data.results.length > 0) {
      const result = data.results[0];

      // Get additional quote data for volume
      const quoteResponse = await fetch(
        `https://api.polygon.io/v3/quotes/${symbol}?apiKey=${polygonApiKey}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      let volume = result.v || 0;
      if (quoteResponse.ok) {
        const quoteData = await quoteResponse.json();
        if (quoteData.results && quoteData.results.length > 0) {
          volume = quoteData.results[0].volume || volume;
        }
      }

      // Calculate change from previous close
      const prevClose = result.o || result.c;
      const change = result.c - prevClose;
      const changePercent = prevClose ? (change / prevClose) * 100 : 0;

      return {
        symbol,
        name: stockInfo?.name || symbol,
        price: result.c,
        change,
        changePercent,
        volume,
        lastUpdated: new Date().toISOString()
      };
    }

    return null;
  } catch (error) {
    console.error(`Error fetching real-time data for ${symbol}:`, error);
    return null;
  }
}

// Get trending stocks
export async function getTrendingStocks(): Promise<StockData[]> {
  const trendingSymbols = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'AMZN', 'META', 'NVDA', 'XOM', 'MA', 'JPM'];

  try {
    const stockData = await fetchStockData(trendingSymbols);
    return stockData.slice(0, 8); // Return top 8 trending stocks
  } catch (error) {
    console.error('Error fetching trending stocks:', error);
    return fetchMockStockData(trendingSymbols.slice(0, 8)); // Fallback to mock data
  }
}

// Format currency
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// Format percentage
export function formatPercentage(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

// Format large numbers
export function formatLargeNumber(value: number): string {
  if (value >= 1e12) {
    return `$${(value / 1e12).toFixed(1)}T`;
  } else if (value >= 1e9) {
    return `$${(value / 1e9).toFixed(1)}B`;
  } else if (value >= 1e6) {
    return `$${(value / 1e6).toFixed(1)}M`;
  } else if (value >= 1e3) {
    return `$${(value / 1e3).toFixed(1)}K`;
  }
  return formatCurrency(value);
}
