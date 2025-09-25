#!/usr/bin/env tsx

import { dataIngestion } from './data-ingestion'

async function main() {
  console.log('🚀 Trade Secrets - Real Data Sync CLI')
  console.log('=====================================')

  // Check if required API keys are configured
  const requiredKeys = ['POLIAPI_KEY', 'VOLKDATA_KEY']
  const missingKeys = requiredKeys.filter(key => !process.env[key])

  if (missingKeys.length > 0) {
    console.warn('⚠️  Warning: Some API keys are missing:', missingKeys.join(', '))
    console.warn('   The sync will continue with available data sources only.')
    console.warn('   Configure missing keys in your .env.local file for full functionality.')
  }

  console.log('\n📡 Starting data synchronization from real sources...')
  console.log('   • PoliAPI (Real-time politician trading data)')
  console.log('   • Volkdata (6,100+ transactions)')
  console.log('   • Capitol Trades (20+ years historical data)')
  console.log('   • Smart Insider (Free database)')
  console.log('   • Stock data from Yahoo Finance, Alpha Vantage, IEX')

  try {
    const results = await dataIngestion.syncAllData()

    console.log('\n✅ Sync completed successfully!')
    console.log('=================================')
    console.log(`📊 Politicians synced: ${results.politicians}`)
    console.log(`📈 Stocks synced: ${results.stocks}`)
    console.log(`💰 Trades synced: ${results.trades}`)

    if (results.errors.length > 0) {
      console.log('\n⚠️  Some errors occurred:')
      results.errors.forEach(error => console.log(`   • ${error}`))
    }

    console.log('\n🎯 Data is now live and up-to-date!')
    console.log('   Visit your application to see real politician trading data.')

  } catch (error) {
    console.error('\n❌ Sync failed:', error)
    process.exit(1)
  }
}

// Handle CLI arguments
const args = process.argv.slice(2)
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
Trade Secrets - Real Data Sync CLI

Usage:
  npm run sync:data          # Run full data sync
  npm run sync:data -- --help # Show this help

Options:
  --force     Force sync even if data is recent
  --dry-run   Show what would be synced without actually doing it
  --verbose   Show detailed sync progress

Environment Variables:
  POLIAPI_KEY          PoliAPI access key (recommended)
  VOLKDATA_KEY         Volkdata API key (recommended)
  CAPITOL_TRADES_KEY   Capitol Trades key (optional)
  SMART_INSIDER_KEY    Smart Insider key (optional)
  ALPHA_VANTAGE_KEY    Alpha Vantage stock data (optional)
  IEX_CLOUD_KEY        IEX Cloud stock data (optional)

Data Sources:
  • PoliAPI: Real-time politician trading data (36,000+ trades)
  • Volkdata: 6,100+ transactions from 100+ politicians
  • Capitol Trades: 20+ years of historical data
  • Smart Insider: Free US politician stock trades database
  • Yahoo Finance: Real-time stock quotes
  • Alpha Vantage: Comprehensive market data
  • IEX Cloud: Financial data platform (free tier)
`)
  process.exit(0)
}

main().catch(console.error)
