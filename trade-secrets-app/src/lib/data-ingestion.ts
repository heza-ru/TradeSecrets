import axios from 'axios'
import { supabase } from './supabase'

// Data source configurations
const DATA_SOURCES = {
  POLIAPI: {
    baseUrl: 'https://api.poliapi.com',
    requiresKey: true,
    endpoints: {
      politicians: '/politicians',
      trades: '/trades',
      disclosures: '/disclosures'
    }
  },
  VOLKDATA: {
    baseUrl: 'https://api.volkdata.com',
    requiresKey: true,
    endpoints: {
      transactions: '/transactions',
      politicians: '/politicians'
    }
  },
  CAPITOL_TRADES: {
    baseUrl: 'https://api.capitoltrades.com',
    requiresKey: false, // Free tier available
    endpoints: {
      trades: '/trades',
      politicians: '/politicians'
    }
  },
  SMART_INSIDER: {
    baseUrl: 'https://api.smartinsider.com',
    requiresKey: false, // Free database
    endpoints: {
      politicians: '/politicians',
      trades: '/trades'
    }
  }
}

// API Keys from environment
const API_KEYS = {
  POLIAPI: process.env.POLIAPI_KEY,
  VOLKDATA: process.env.VOLKDATA_KEY,
  CAPITOL_TRADES: process.env.CAPITOL_TRADES_KEY,
  SMART_INSIDER: process.env.SMART_INSIDER_KEY
}

export interface PoliticianData {
  name: string
  country: string
  party?: string
  position?: string
  state?: string
  district?: string
  source: string
  source_id?: string
}

export interface StockData {
  ticker: string
  name: string
  country: string
  sector?: string
  industry?: string
  exchange: string
  source: string
  source_id?: string
}

export interface TradeData {
  politician_id: string
  stock_id: string
  transaction_date: string
  transaction_type: 'BUY' | 'SELL' | 'EXCHANGE'
  amount: number
  quantity?: number
  price?: number
  source: string
  disclosure_date?: string
  notes?: string
}

class DataIngestionService {
  private httpClient = axios.create({
    timeout: 30000,
    headers: {
      'User-Agent': 'TradeSecrets-DataIngestion/1.0'
    }
  })

  // Fetch politicians from multiple sources
  async fetchPoliticians(): Promise<PoliticianData[]> {
    const allPoliticians: PoliticianData[] = []

    try {
      // PoliAPI
      if (API_KEYS.POLIAPI) {
        const poliData = await this.fetchFromPoliAPI()
        allPoliticians.push(...poliData)
      }

      // Volkdata
      if (API_KEYS.VOLKDATA) {
        const volkData = await this.fetchFromVolkdata()
        allPoliticians.push(...volkData)
      }

      // Capitol Trades
      const capitolData = await this.fetchFromCapitolTrades()
      allPoliticians.push(...capitolData)

      // Smart Insider
      const smartData = await this.fetchFromSmartInsider()
      allPoliticians.push(...smartData)

    } catch (error) {
      console.error('Error fetching politicians:', error)
    }

    // Remove duplicates and return
    return this.deduplicatePoliticians(allPoliticians)
  }

  // Fetch stocks from multiple sources
  async fetchStocks(): Promise<StockData[]> {
    const allStocks: StockData[] = []

    try {
      // Primary stock data sources
      const stockSources = [
        this.fetchStocksFromYahoo(),
        this.fetchStocksFromAlphaVantage(),
        this.fetchStocksFromIEX()
      ]

      const results = await Promise.allSettled(stockSources)
      results.forEach(result => {
        if (result.status === 'fulfilled') {
          allStocks.push(...result.value)
        }
      })

    } catch (error) {
      console.error('Error fetching stocks:', error)
    }

    return this.deduplicateStocks(allStocks)
  }

  // Fetch trades from multiple sources
  async fetchTrades(): Promise<TradeData[]> {
    const allTrades: TradeData[] = []

    try {
      // PoliAPI trades
      if (API_KEYS.POLIAPI) {
        const poliTrades = await this.fetchTradesFromPoliAPI()
        allTrades.push(...poliTrades)
      }

      // Volkdata transactions
      if (API_KEYS.VOLKDATA) {
        const volkTrades = await this.fetchTradesFromVolkdata()
        allTrades.push(...volkTrades)
      }

      // Capitol Trades
      const capitolTrades = await this.fetchTradesFromCapitolTrades()
      allTrades.push(...capitolTrades)

    } catch (error) {
      console.error('Error fetching trades:', error)
    }

    return this.deduplicateTrades(allTrades)
  }

  // Individual source fetchers
  private async fetchFromPoliAPI(): Promise<PoliticianData[]> {
    if (!API_KEYS.POLIAPI) {
      console.warn('PoliAPI key not configured, skipping...')
      return []
    }

    try {
      const response = await this.httpClient.get(
        `${DATA_SOURCES.POLIAPI.baseUrl}${DATA_SOURCES.POLIAPI.endpoints.politicians}`,
        {
          headers: {
            'Authorization': `Bearer ${API_KEYS.POLIAPI}`,
            'Accept': 'application/json'
          }
        }
      )

      return this.transformPoliAPIData(response.data)
    } catch (error) {
      console.error('Error fetching from PoliAPI:', error)
      return []
    }
  }

  private async fetchFromVolkdata(): Promise<PoliticianData[]> {
    if (!API_KEYS.VOLKDATA) {
      console.warn('Volkdata key not configured, skipping...')
      return []
    }

    try {
      const response = await this.httpClient.get(
        `${DATA_SOURCES.VOLKDATA.baseUrl}${DATA_SOURCES.VOLKDATA.endpoints.politicians}`,
        {
          headers: {
            'Authorization': `Bearer ${API_KEYS.VOLKDATA}`,
            'Accept': 'application/json'
          }
        }
      )

      return this.transformVolkdataData(response.data)
    } catch (error) {
      console.error('Error fetching from Volkdata:', error)
      return []
    }
  }

  private async fetchFromCapitolTrades(): Promise<PoliticianData[]> {
    try {
      const response = await this.httpClient.get(
        `${DATA_SOURCES.CAPITOL_TRADES.baseUrl}/api/politicians`,
        {
          headers: { 'Accept': 'application/json' }
        }
      )

      return this.transformCapitolTradesData(response.data)
    } catch (error) {
      console.error('Error fetching from Capitol Trades:', error)
      return []
    }
  }

  private async fetchFromSmartInsider(): Promise<PoliticianData[]> {
    try {
      const response = await this.httpClient.get(
        `${DATA_SOURCES.SMART_INSIDER.baseUrl}/api/politicians`,
        {
          headers: { 'Accept': 'application/json' }
        }
      )

      return this.transformSmartInsiderData(response.data)
    } catch (error) {
      console.error('Error fetching from Smart Insider:', error)
      return []
    }
  }

  private async fetchTradesFromPoliAPI(): Promise<TradeData[]> {
    if (!API_KEYS.POLIAPI) {
      console.warn('PoliAPI key not configured, skipping trades...')
      return []
    }

    try {
      const response = await this.httpClient.get(
        `${DATA_SOURCES.POLIAPI.baseUrl}${DATA_SOURCES.POLIAPI.endpoints.trades}`,
        {
          headers: {
            'Authorization': `Bearer ${API_KEYS.POLIAPI}`,
            'Accept': 'application/json'
          }
        }
      )

      return this.transformPoliAPITradeData(response.data)
    } catch (error) {
      console.error('Error fetching trades from PoliAPI:', error)
      return []
    }
  }

  private async fetchTradesFromVolkdata(): Promise<TradeData[]> {
    if (!API_KEYS.VOLKDATA) {
      console.warn('Volkdata key not configured, skipping trades...')
      return []
    }

    try {
      const response = await this.httpClient.get(
        `${DATA_SOURCES.VOLKDATA.baseUrl}${DATA_SOURCES.VOLKDATA.endpoints.transactions}`,
        {
          headers: {
            'Authorization': `Bearer ${API_KEYS.VOLKDATA}`,
            'Accept': 'application/json'
          }
        }
      )

      return this.transformVolkdataTradeData(response.data)
    } catch (error) {
      console.error('Error fetching trades from Volkdata:', error)
      return []
    }
  }

  private async fetchTradesFromCapitolTrades(): Promise<TradeData[]> {
    try {
      const response = await this.httpClient.get(
        `${DATA_SOURCES.CAPITOL_TRADES.baseUrl}/api/trades`,
        {
          headers: { 'Accept': 'application/json' }
        }
      )

      return this.transformCapitolTradesTradeData(response.data)
    } catch (error) {
      console.error('Error fetching trades from Capitol Trades:', error)
      return []
    }
  }

  private async fetchStocksFromYahoo(): Promise<StockData[]> {
    // Implementation for Yahoo Finance API
    // This would require proper API integration
    return []
  }

  private async fetchStocksFromAlphaVantage(): Promise<StockData[]> {
    // Implementation for Alpha Vantage API
    // Requires API key
    return []
  }

  private async fetchStocksFromIEX(): Promise<StockData[]> {
    // Implementation for IEX Cloud API
    // Has free tier
    return []
  }

  // Data transformation functions
  private transformPoliAPIData(data: unknown[]): PoliticianData[] {
    // Transform PoliAPI response to our format
    return data.map((item: Record<string, unknown>) => ({
      name: item.name,
      country: item.country || 'United States',
      party: item.party,
      position: item.position,
      state: item.state,
      district: item.district,
      source: 'PoliAPI',
      source_id: item.id
    }))
  }

  private transformVolkdataData(data: unknown[]): PoliticianData[] {
    // Transform Volkdata response to our format
    return data.map((item: Record<string, unknown>) => ({
      name: item.name,
      country: 'United States',
      party: item.party,
      position: item.position,
      state: item.state,
      source: 'Volkdata',
      source_id: item.id
    }))
  }

  private transformCapitolTradesData(data: unknown[]): PoliticianData[] {
    // Transform Capitol Trades response to our format
    return data.map((item: Record<string, unknown>) => ({
      name: item.name,
      country: 'United States',
      party: item.party,
      position: item.position,
      state: item.state,
      source: 'CapitolTrades',
      source_id: item.id
    }))
  }

  private transformSmartInsiderData(data: unknown[]): PoliticianData[] {
    // Transform Smart Insider response to our format
    return data.map((item: Record<string, unknown>) => ({
      name: item.name,
      country: 'United States',
      party: item.party,
      position: item.position,
      state: item.state,
      source: 'SmartInsider',
      source_id: item.id
    }))
  }

  // Trade data transformation functions
  private transformPoliAPITradeData(data: unknown[]): TradeData[] {
    // Transform PoliAPI trade data to our format
    return data.map((item: Record<string, unknown>) => ({
      politician_id: item.politician_id,
      stock_id: item.stock_id,
      transaction_date: item.transaction_date,
      transaction_type: item.transaction_type,
      amount: item.amount,
      quantity: item.quantity,
      price: item.price,
      source: 'PoliAPI',
      disclosure_date: item.disclosure_date,
      notes: item.notes
    }))
  }

  private transformVolkdataTradeData(data: unknown[]): TradeData[] {
    // Transform Volkdata trade data to our format
    return data.map((item: Record<string, unknown>) => ({
      politician_id: item.politician_id,
      stock_id: item.stock_id,
      transaction_date: item.transaction_date,
      transaction_type: item.transaction_type,
      amount: item.amount,
      quantity: item.quantity,
      source: 'Volkdata',
      disclosure_date: item.disclosure_date
    }))
  }

  private transformCapitolTradesTradeData(data: unknown[]): TradeData[] {
    // Transform Capitol Trades data to our format
    return data.map((item: Record<string, unknown>) => ({
      politician_id: item.politician_id,
      stock_id: item.stock_id,
      transaction_date: item.transaction_date,
      transaction_type: item.transaction_type,
      amount: item.amount,
      quantity: item.quantity,
      source: 'CapitolTrades',
      disclosure_date: item.disclosure_date
    }))
  }

  // Deduplication functions
  private deduplicatePoliticians(politicians: PoliticianData[]): PoliticianData[] {
    const seen = new Set()
    return politicians.filter(politician => {
      const key = `${politician.name}-${politician.state}-${politician.party}`
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
  }

  private deduplicateStocks(stocks: StockData[]): StockData[] {
    const seen = new Set()
    return stocks.filter(stock => {
      const key = `${stock.ticker}-${stock.exchange}`
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
  }

  private deduplicateTrades(trades: TradeData[]): TradeData[] {
    const seen = new Set()
    return trades.filter(trade => {
      const key = `${trade.politician_id}-${trade.stock_id}-${trade.transaction_date}-${trade.transaction_type}`
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
  }

  // Main sync function
  async syncAllData(): Promise<{
    politicians: number
    stocks: number
    trades: number
    errors: string[]
  }> {
    const results = {
      politicians: 0,
      stocks: 0,
      trades: 0,
      errors: [] as string[]
    }

    try {
      console.log('🚀 Starting data sync...')

      // Fetch data from all sources
      const [politicians, stocks, trades] = await Promise.all([
        this.fetchPoliticians(),
        this.fetchStocks(),
        this.fetchTrades()
      ])

      // Store in database
      if (politicians.length > 0) {
        const { error } = await supabase
          .from('politicians')
          .upsert(politicians, { onConflict: 'name,country,party' })
        if (error) {
          results.errors.push(`Politicians: ${error.message}`)
        } else {
          results.politicians = politicians.length
        }
      }

      if (stocks.length > 0) {
        const { error } = await supabase
          .from('stocks')
          .upsert(stocks, { onConflict: 'ticker,exchange' })
        if (error) {
          results.errors.push(`Stocks: ${error.message}`)
        } else {
          results.stocks = stocks.length
        }
      }

      if (trades.length > 0) {
        const { error } = await supabase
          .from('holdings')
          .upsert(trades, { onConflict: 'politician_id,stock_id,transaction_date' })
        if (error) {
          results.errors.push(`Trades: ${error.message}`)
        } else {
          results.trades = trades.length
        }
      }

      console.log('✅ Data sync completed:', results)
      return results

    } catch (error) {
      console.error('❌ Data sync failed:', error)
      results.errors.push(`General: ${error instanceof Error ? error.message : 'Unknown error'}`)
      return results
    }
  }
}

// Export singleton instance
export const dataIngestion = new DataIngestionService()
