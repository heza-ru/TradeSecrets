"use client"

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Wifi, WifiOff, RefreshCw, AlertCircle, Database } from 'lucide-react'

interface SyncStatus {
  lastSync: Date | null
  isOnline: boolean
  errorCount: number
  totalRecords: {
    politicians: number
    stocks: number
    trades: number
  }
}

export function RealTimeSync() {
  const [status, setStatus] = useState<SyncStatus>({
    lastSync: null,
    isOnline: true,
    errorCount: 0,
    totalRecords: {
      politicians: 0,
      stocks: 0,
      trades: 0
    }
  })

  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Initial data load
    loadSyncStatus()

    // Set up real-time subscriptions
    const politiciansSubscription = supabase
      .channel('politicians_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'politicians' },
        (payload) => {
          console.log('Politicians updated:', payload)
          updateRecordCounts()
        }
      )
      .subscribe()

    const stocksSubscription = supabase
      .channel('stocks_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'stocks' },
        (payload) => {
          console.log('Stocks updated:', payload)
          updateRecordCounts()
        }
      )
      .subscribe()

    const holdingsSubscription = supabase
      .channel('holdings_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'holdings' },
        (payload) => {
          console.log('Holdings updated:', payload)
          updateRecordCounts()
        }
      )
      .subscribe()

    // Cleanup subscriptions
    return () => {
      politiciansSubscription.unsubscribe()
      stocksSubscription.unsubscribe()
      holdingsSubscription.unsubscribe()
    }
  }, [])

  const loadSyncStatus = async () => {
    try {
      setIsLoading(true)

      // Check if Supabase is properly configured
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      if (!supabaseUrl || !supabaseKey) {
        // Use mock data for development
        setStatus(prev => ({
          ...prev,
          isOnline: false,
          totalRecords: {
            politicians: 5, // Mock data
            stocks: 6,     // Mock data
            trades: 16     // Mock data
          },
          lastSync: new Date()
        }))
        return
      }

      // Get record counts
      const [politiciansRes, stocksRes, holdingsRes] = await Promise.all([
        supabase.from('politicians').select('*', { count: 'exact', head: true }),
        supabase.from('stocks').select('*', { count: 'exact', head: true }),
        supabase.from('holdings').select('*', { count: 'exact', head: true })
      ])

      setStatus(prev => ({
        ...prev,
        isOnline: true,
        totalRecords: {
          politicians: politiciansRes.count || 0,
          stocks: stocksRes.count || 0,
          trades: holdingsRes.count || 0
        },
        lastSync: new Date()
      }))

    } catch (error) {
      console.error('Failed to load sync status:', error)
      setStatus(prev => ({
        ...prev,
        isOnline: false,
        errorCount: prev.errorCount + 1
      }))
    } finally {
      setIsLoading(false)
    }
  }

  const updateRecordCounts = async () => {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      if (!supabaseUrl || !supabaseKey) {
        // Use mock data for development
        setStatus(prev => ({
          ...prev,
          totalRecords: {
            politicians: 5,
            stocks: 6,
            trades: 16
          },
          lastSync: new Date()
        }))
        return
      }

      const [politiciansRes, stocksRes, holdingsRes] = await Promise.all([
        supabase.from('politicians').select('*', { count: 'exact', head: true }),
        supabase.from('stocks').select('*', { count: 'exact', head: true }),
        supabase.from('holdings').select('*', { count: 'exact', head: true })
      ])

      setStatus(prev => ({
        ...prev,
        totalRecords: {
          politicians: politiciansRes.count || 0,
          stocks: stocksRes.count || 0,
          trades: holdingsRes.count || 0
        },
        lastSync: new Date()
      }))

    } catch (error) {
      console.error('Failed to update record counts:', error)
    }
  }

  const handleManualSync = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/sync-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_DATA_SYNC_KEY || 'dev-key'}`
        }
      })

      if (response.ok) {
        await loadSyncStatus()
      } else {
        throw new Error('Sync failed')
      }
    } catch (error) {
      console.error('Manual sync failed:', error)
      setStatus(prev => ({
        ...prev,
        errorCount: prev.errorCount + 1
      }))
    } finally {
      setIsLoading(false)
    }
  }

  const formatLastSync = (date: Date | null) => {
    if (!date) return 'Never'

    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`

    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`

    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays}d ago`
  }

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            {status.isOnline ? (
              <Wifi className="h-4 w-4 text-green-600" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-600" />
            )}
            <span className="font-medium">Real-time Data Sync</span>
          </div>

          <div className="flex items-center space-x-2">
            <Badge variant={status.isOnline ? "default" : "destructive"}>
              {status.isOnline ? "Online" : "Offline"}
            </Badge>

            <button
              onClick={handleManualSync}
              disabled={isLoading}
              className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
              title="Manual sync"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {status.totalRecords.politicians.toLocaleString()}
            </div>
            <div className="text-gray-600">Politicians</div>
          </div>

          <div>
            <div className="text-2xl font-bold text-green-600">
              {status.totalRecords.stocks.toLocaleString()}
            </div>
            <div className="text-gray-600">Stocks</div>
          </div>

          <div>
            <div className="text-2xl font-bold text-purple-600">
              {status.totalRecords.trades.toLocaleString()}
            </div>
            <div className="text-gray-600">Trades</div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>
              Last sync: {formatLastSync(status.lastSync)}
            </span>

            {status.errorCount > 0 && (
              <div className="flex items-center space-x-1 text-orange-600">
                <AlertCircle className="h-3 w-3" />
                <span>{status.errorCount} errors</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-2 text-xs text-muted-foreground">
          <div className="flex items-center">
            <Database className="mr-1 h-3 w-3" />
            Connected to: PoliAPI, Volkdata, Capitol Trades, Smart Insider
          </div>
          <div className="flex items-center mt-1">
            <RefreshCw className="mr-1 h-3 w-3" />
            Auto-sync: Every hour | Real-time updates enabled
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
