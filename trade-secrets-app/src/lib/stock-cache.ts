import { supabase } from './supabase'
import type { StockData, CachedStockData } from './stock-types'

// Cache stock data in Supabase
export async function cacheStockData(stockData: StockData[], userIp?: string, userTimezone?: string): Promise<void> {
  try {
    const cacheData: Omit<CachedStockData, 'id'>[] = stockData.map(stock => ({
      symbol: stock.symbol,
      name: stock.name,
      price: stock.price,
      change: stock.change,
      changePercent: stock.changePercent,
      volume: stock.volume,
      marketCap: stock.marketCap || 0,
      fetched_at_gmt: new Date().toISOString(),
      lastUpdated: stock.lastUpdated,
      user_ip: userIp,
      user_timezone: userTimezone
    }));

    const { error } = await supabase
      .from('stock_cache')
      .upsert(cacheData, {
        onConflict: 'symbol',
        ignoreDuplicates: false
      });

    if (error) {
      console.warn('Supabase stock cache not available (table may not exist):', error.message);
      console.log('💡 To enable caching, run the SQL schema from src/lib/supabase-schema.sql in your Supabase SQL Editor');
    } else {
      console.log(`✅ Cached ${cacheData.length} stock records`);
    }
  } catch (error) {
    console.warn('Failed to cache stock data (table may not exist):', error);
    console.log('💡 To enable caching, run the SQL schema from src/lib/supabase-schema.sql in your Supabase SQL Editor');
  }
}

// Get cached stock data from Supabase
export async function getCachedStockData(symbols: string[]): Promise<StockData[]> {
  try {
    const { data, error } = await supabase
      .from('stock_cache')
      .select('*')
      .in('symbol', symbols)
      .order('fetched_at_gmt', { ascending: false });

    if (error) {
      console.warn('Supabase stock cache not available (table may not exist):', error.message);
      console.log('💡 To enable caching, run the SQL schema from src/lib/supabase-schema.sql in your Supabase SQL Editor');
      return [];
    }

    // Group by symbol and get the latest entry for each
    const latestData: { [key: string]: CachedStockData } = {};
    data?.forEach((item: CachedStockData) => {
      if (!latestData[item.symbol] || new Date(item.fetched_at_gmt) > new Date(latestData[item.symbol].fetched_at_gmt)) {
        latestData[item.symbol] = item;
      }
    });

    return Object.values(latestData).map(item => ({
      symbol: item.symbol,
      name: item.name,
      price: item.price,
      change: item.change,
      changePercent: item.changePercent,
      volume: item.volume,
      marketCap: item.marketCap,
      lastUpdated: item.lastUpdated
    }));
  } catch (error) {
    console.error('Failed to get cached stock data:', error);
    return [];
  }
}

// Get user location and timezone based on IP
export async function getUserLocation(): Promise<{ip: string, timezone: string, country: string}> {
  try {
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();

    return {
      ip: data.ip || 'unknown',
      timezone: data.timezone || 'UTC',
      country: data.country_code || 'US'
    };
  } catch (error) {
    console.error('Failed to get user location:', error);
    return {
      ip: 'unknown',
      timezone: 'UTC',
      country: 'US'
    };
  }
}

// Format timestamp for display
export function formatTimestamp(timestamp: string, userTimezone?: string): {
  gmt: string;
  local: string;
  relative: string;
} {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

  let relative = '';
  if (diffInMinutes < 1) {
    relative = 'Just now';
  } else if (diffInMinutes < 60) {
    relative = `${diffInMinutes}m ago`;
  } else if (diffInMinutes < 1440) { // Less than 24 hours
    const hours = Math.floor(diffInMinutes / 60);
    const minutes = diffInMinutes % 60;
    relative = `${hours}h ${minutes}m ago`;
  } else {
    const days = Math.floor(diffInMinutes / 1440);
    relative = `${days}d ago`;
  }

  const gmtFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  const localFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: userTimezone || 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return {
    gmt: gmtFormatter.format(date),
    local: localFormatter.format(date),
    relative
  };
}
