import { NextRequest, NextResponse } from 'next/server'
import { dataIngestion } from '@/lib/data-ingestion'

export async function POST(request: NextRequest) {
  try {
    // Verify API key for security
    const authHeader = request.headers.get('authorization')
    const expectedKey = process.env.DATA_SYNC_API_KEY

    if (expectedKey && authHeader !== `Bearer ${expectedKey}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    console.log('🚀 Starting data synchronization...')

    // Run the sync process
    const results = await dataIngestion.syncAllData()

    // Log results
    console.log('✅ Data sync completed:', results)

    return NextResponse.json({
      success: true,
      message: 'Data synchronization completed',
      results,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Data sync failed:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Data synchronization failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// GET endpoint for status check
export async function GET() {
  return NextResponse.json({
    status: 'Data sync service is running',
    endpoints: {
      sync: 'POST /api/sync-data',
      status: 'GET /api/sync-data'
    },
    features: [
      'Real-time politician data',
      'Multi-source data aggregation',
      'Automatic deduplication',
      'Comprehensive stock information'
    ]
  })
}
