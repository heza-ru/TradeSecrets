import { supabase } from './supabase'

export async function testSupabaseConnection() {
  try {
    console.log('Testing Supabase connection...')

    // Test basic connection
    const { data, error } = await supabase
      .from('stock_cache')
      .select('count', { count: 'exact', head: true })

    if (error) {
      console.error('❌ Supabase connection failed:', error.message)
      console.log('🔧 Run the SQL schema in your Supabase SQL Editor:')
      console.log('📄 File: src/lib/supabase-schema.sql')
      return false
    }

    console.log('✅ Supabase connection successful!')
    console.log('📊 Stock cache table exists and is accessible')

    // Test inserting a test record
    const testData = {
      symbol: 'TEST',
      name: 'Test Stock',
      price: 100.00,
      change: 0.00,
      change_percent: 0.00,
      volume: 1000000,
      market_cap: 1000000000,
      fetched_at_gmt: new Date().toISOString(),
      last_updated: new Date().toISOString(),
      user_ip: '127.0.0.1',
      user_timezone: 'UTC'
    }

    const { error: insertError } = await supabase
      .from('stock_cache')
      .insert([testData])

    if (insertError) {
      console.error('❌ Insert test failed:', insertError.message)
      return false
    }

    console.log('✅ Test data inserted successfully')

    // Clean up test data
    const { error: deleteError } = await supabase
      .from('stock_cache')
      .delete()
      .eq('symbol', 'TEST')

    if (deleteError) {
      console.warn('⚠️  Could not clean up test data:', deleteError.message)
    } else {
      console.log('✅ Test data cleaned up')
    }

    return true
  } catch (error) {
    console.error('❌ Unexpected error:', error)
    return false
  }
}

export async function createSupabaseTables() {
  try {
    console.log('Creating Supabase tables...')

    // Read the schema file
    const schemaResponse = await fetch('/src/lib/supabase-schema.sql')
    const schemaSQL = await schemaResponse.text()

    // Split by semicolon to run each statement separately
    const statements = schemaSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))

    console.log(`Found ${statements.length} SQL statements to execute`)

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      if (statement.trim()) {
        console.log(`Executing statement ${i + 1}/${statements.length}...`)

        const { error } = await supabase.rpc('exec_sql', { sql: statement })

        if (error) {
          console.error(`❌ Statement ${i + 1} failed:`, error.message)
          return false
        }
      }
    }

    console.log('✅ All tables created successfully!')
    return true
  } catch (error) {
    console.error('❌ Failed to create tables:', error)
    return false
  }
}

export async function manualSyncStockData() {
  try {
    console.log('Starting manual stock data sync...')

    const { fetchStockData } = await import('./stock-service')
    const { cacheStockData, getUserLocation } = await import('./stock-cache')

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

      console.log(`✅ Successfully synced ${freshData.length} stocks`)
      return { success: true, count: freshData.length, timestamp: new Date().toISOString() }
    } else {
      console.warn('⚠️ No fresh data received from APIs')
      return { success: false, count: 0, error: 'No data received' }
    }
  } catch (error) {
    console.error('❌ Manual sync failed:', error)
    return { success: false, count: 0, error: error.message }
  }
}
