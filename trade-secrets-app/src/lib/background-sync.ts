import { fetchStockData } from './stock-service'
import { cacheStockData, getUserLocation } from './stock-cache'

// Background sync service to keep stock data fresh
export async function syncStockDataInBackground() {
  try {
    console.log('Starting background stock data sync...')

    // Symbols to sync
    const symbolsToSync = [
      'AAPL', 'MSFT', 'GOOGL', 'TSLA', 'AMZN', 'META', 'NVDA',
      'XOM', 'MA', 'SPY', 'QQQ', 'IWM', 'VTI'
    ]

    // Get user location for timezone tracking
    const userLocation = await getUserLocation()

    // Fetch fresh data
    const freshData = await fetchStockData(symbolsToSync, true)

    if (freshData.length > 0) {
      // Cache the data with user location info
      await cacheStockData(freshData, userLocation.ip, userLocation.timezone)

      console.log(`Successfully synced ${freshData.length} stocks`)
      return { success: true, count: freshData.length, timestamp: new Date().toISOString() }
    } else {
      console.warn('No fresh data received from APIs')
      return { success: false, count: 0, error: 'No data received' }
    }
  } catch (error) {
    console.error('Background sync failed:', error)
    return { success: false, count: 0, error: error.message }
  }
}

// Periodic sync every 5 minutes (disabled for now due to issues)
let syncInterval: NodeJS.Timeout | null = null

export function startBackgroundSync(intervalMinutes: number = 5) {
  console.log('Background sync disabled - use manual sync instead')
  // Disabled for now to avoid issues
  // if (syncInterval) {
  //   clearInterval(syncInterval)
  // }
  //
  // // Sync immediately
  // syncStockDataInBackground()
  //
  // // Then sync every interval
  // syncInterval = setInterval(() => {
  //   syncStockDataInBackground()
  // }, intervalMinutes * 60 * 1000)
  //
  // console.log(`Background sync started - syncing every ${intervalMinutes} minutes`)
}

export function stopBackgroundSync() {
  if (syncInterval) {
    clearInterval(syncInterval)
    syncInterval = null
    console.log('Background sync stopped')
  }
}

// Manual sync trigger
export async function triggerManualSync() {
  console.log('Manual sync triggered')
  return await syncStockDataInBackground()
}
