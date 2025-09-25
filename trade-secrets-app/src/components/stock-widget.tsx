"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown, RefreshCw, Wifi, WifiOff, Clock } from "lucide-react"
import { fetchStockData, formatCurrency, formatPercentage, formatLargeNumber, hasApiKey } from "@/lib/stock-service"
import { getCachedStockData, getUserLocation, formatTimestamp } from "@/lib/stock-cache"
import type { StockData } from "@/lib/stock-types"

interface StockWidgetProps {
  symbol: string
  showPrice?: boolean
  showChange?: boolean
  showVolume?: boolean
  compact?: boolean
}

export function StockWidget({
  symbol,
  showPrice = true,
  showChange = true,
  showVolume = false,
  compact = false
}: StockWidgetProps) {
  const [stockData, setStockData] = useState<StockData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userTimezone, setUserTimezone] = useState<string>('UTC')
  const [timestampInfo, setTimestampInfo] = useState<{gmt: string, local: string, relative: string} | null>(null)

  useEffect(() => {
    const loadStockData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Get user location for timezone
        const userLocation = await getUserLocation()
        setUserTimezone(userLocation.timezone)

        // Fetch stock data
        const data = await fetchStockData([symbol])
        if (data.length > 0) {
          setStockData(data[0])
          // Format timestamp for display
          setTimestampInfo(formatTimestamp(data[0].lastUpdated, userLocation.timezone))
        } else {
          setError('Stock data not found')
        }
      } catch (err) {
        setError('Failed to load stock data')
      } finally {
        setIsLoading(false)
      }
    }

    loadStockData()

    // Refresh data every 30 seconds
    const interval = setInterval(loadStockData, 30000)
    return () => clearInterval(interval)
  }, [symbol])

  if (isLoading) {
    return (
      <Card className={compact ? "rounded-xl border border-border bg-card p-3" : "rounded-2xl border border-border bg-card hover:bg-muted/50 transition-all duration-300 cursor-pointer p-5"}>
        <CardContent className={compact ? "p-0" : "p-0"}>
          <div className="flex items-start space-x-3">
            <div className={compact ? "w-8 h-8" : "w-10 h-10"} className="rounded-lg bg-muted flex items-center justify-center animate-pulse">
              <div className={compact ? "w-4 h-4" : "w-6 h-6"} className="rounded bg-muted-foreground/20" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded animate-pulse" />
              <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error || !stockData) {
    return (
      <Card className={compact ? "rounded-xl border border-border bg-card p-3" : "rounded-2xl border border-border bg-card hover:bg-muted/50 transition-all duration-300 cursor-pointer p-5"}>
        <CardContent className={compact ? "p-0" : "p-0"}>
          <div className="flex items-start space-x-3">
            <div className={compact ? "w-8 h-8" : "w-10 h-10"} className="rounded-lg bg-destructive/10 flex items-center justify-center">
              {hasApiKey() ? (
                <RefreshCw className={compact ? "w-4 h-4" : "w-5 h-5"} className="text-destructive" />
              ) : (
                <WifiOff className={compact ? "w-4 h-4" : "w-5 h-5"} className="text-muted-foreground" />
              )}
            </div>
            <div className="flex-1">
              <h3 className={compact ? "font-semibold text-sm" : "font-semibold mb-2"}>
                {symbol}
              </h3>
              <p className="text-xs text-muted-foreground">
                {hasApiKey() ? (error || 'Data unavailable') : 'API key required'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={compact ? "rounded-xl border border-border bg-card p-3" : "rounded-2xl border border-border bg-card hover:bg-muted/50 transition-all duration-300 cursor-pointer p-5"}>
      <CardContent className={compact ? "p-0" : "p-0"}>
        <div className="flex items-start space-x-3">
          <div className={compact ? "w-8 h-8" : "w-10 h-10"} className={`rounded-lg flex items-center justify-center font-bold text-sm ${stockData.change >= 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
            {stockData.symbol}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <h3 className={compact ? "font-semibold text-sm" : "font-semibold text-card-foreground"}>
                {stockData.symbol}
              </h3>
              {showPrice && (
                <span className={compact ? "font-bold text-sm" : "font-bold text-card-foreground text-lg"}>
                  {formatCurrency(stockData.price)}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <p className={compact ? "text-xs" : "text-sm"} className="text-muted-foreground">
                {stockData.name}
              </p>

              {showChange && (
                <div className="flex items-center space-x-1">
                  {stockData.change >= 0 ? (
                    <TrendingUp className={compact ? "w-3 h-3" : "w-4 h-4"} className="text-green-600" />
                  ) : (
                    <TrendingDown className={compact ? "w-3 h-3" : "w-4 h-4"} className="text-red-600" />
                  )}
                  <span className={`font-medium text-sm ${stockData.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatPercentage(stockData.changePercent)}
                  </span>
                </div>
              )}
            </div>

            {showVolume && (
              <div className="mt-1 space-y-1">
                <p className="text-xs text-muted-foreground">
                  Vol: {formatLargeNumber(stockData.volume)}
                </p>
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-2 ${hasApiKey() ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                  <p className="text-xs text-muted-foreground">
                    {hasApiKey() ? 'Live' : 'Demo'} • {timestampInfo?.relative || 'Just now'}
                  </p>
                </div>
                {timestampInfo && (
                  <div className="mt-1 space-y-1">
                    <p className="text-xs text-muted-foreground opacity-75">
                      GMT: {timestampInfo.gmt}
                    </p>
                    <p className="text-xs text-muted-foreground opacity-75">
                      Local: {timestampInfo.local}
                    </p>
                    <p className="text-xs text-muted-foreground opacity-75">
                      Via: {process.env.POLYGON_API_KEY ? 'Polygon.io' : process.env.FINNHUB_API_KEY ? 'Finnhub.io' : 'Demo'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Stock ticker component for showing multiple stocks
interface StockTickerProps {
  symbols: string[]
  compact?: boolean
}

export function StockTicker({ symbols, compact = false }: StockTickerProps) {
  const [stocks, setStocks] = useState<StockData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadStocks = async () => {
      setIsLoading(true)
      try {
        const data = await fetchStockData(symbols)
        setStocks(data)
      } catch (error) {
        console.error('Error loading stock ticker:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadStocks()
  }, [symbols])

  if (isLoading) {
    return (
      <div className="flex space-x-2 overflow-x-auto">
        {symbols.map((symbol) => (
          <StockWidget key={symbol} symbol={symbol} compact showPrice showChange showVolume={false} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex space-x-2 overflow-x-auto pb-2">
      {stocks.map((stock) => (
        <StockWidget
          key={stock.symbol}
          symbol={stock.symbol}
          compact
          showPrice
          showChange
          showVolume={false}
        />
      ))}
    </div>
  )
}
