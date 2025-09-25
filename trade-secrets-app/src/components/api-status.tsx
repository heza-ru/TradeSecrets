"use client"

import { useState, useEffect } from "react"
import { Wifi, WifiOff, AlertCircle, Clock } from "lucide-react"
import { hasApiKey } from "@/lib/stock-service"
import { getCachedStockData, formatTimestamp } from "@/lib/stock-cache"
import type { StockData } from "@/lib/stock-types"

export function ApiStatus() {
  const [apiConnected, setApiConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [lastFetchTime, setLastFetchTime] = useState<{gmt: string, local: string, relative: string} | null>(null)

  useEffect(() => {
    const checkApiConnection = async () => {
      setIsLoading(true)

      if (!hasApiKey()) {
        setApiConnected(false)
        setIsLoading(false)
        return
      }

      try {
        const polygonApiKey = process.env.POLYGON_API_KEY
        const finnhubApiKey = process.env.FINNHUB_API_KEY

        let connected = false

        // Test Polygon API first
        if (polygonApiKey) {
          try {
            const response = await fetch(
              `https://api.polygon.io/v2/aggs/ticker/AAPL/prev?adjusted=true&apiKey=${polygonApiKey}`,
              {
                method: 'GET',
                headers: {
                  'Accept': 'application/json',
                },
              }
            )
            connected = response.ok
          } catch (error) {
            console.warn('Polygon API test failed:', error)
          }
        }

        // Test Finnhub API if Polygon failed
        if (!connected && finnhubApiKey) {
          try {
            const response = await fetch(
              `https://finnhub.io/api/v1/quote?symbol=AAPL&token=${finnhubApiKey}`,
              {
                method: 'GET',
                headers: {
                  'Accept': 'application/json',
                },
              }
            )
            connected = response.ok
          } catch (error) {
            console.warn('Finnhub API test failed:', error)
          }
        }

        setApiConnected(connected)

        // Get last fetch time from cached data
        try {
          const cachedData = await getCachedStockData(['AAPL']) // Test with AAPL
          if (cachedData.length > 0) {
            setLastFetchTime(formatTimestamp(cachedData[0].lastUpdated, 'UTC'))
          }
        } catch (error) {
          console.error('Failed to get cached data timestamp:', error)
        }
      } catch (error) {
        console.error('API connection test failed:', error)
        setApiConnected(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkApiConnection()

    // Check API connection every 2 minutes
    const interval = setInterval(checkApiConnection, 120000)
    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
        <div className="w-3 h-3 rounded-full bg-muted animate-pulse"></div>
        <span>Checking API...</span>
      </div>
    )
  }

  if (!hasApiKey()) {
    return (
      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
        <WifiOff className="w-3 h-3" />
        <span>API Keys Required</span>
      </div>
    )
  }

  if (!apiConnected) {
    return (
      <div className="flex items-center space-x-2 text-xs text-destructive">
        <AlertCircle className="w-3 h-3" />
        <span>API Connection Failed</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center space-y-1">
      <div className="flex items-center space-x-2 text-xs text-green-600">
        <Wifi className="w-3 h-3" />
        <span>Live Data Connected</span>
      </div>
      {lastFetchTime && (
        <div className="flex items-center space-x-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>Last updated: {lastFetchTime.relative}</span>
        </div>
      )}
    </div>
  )
}
