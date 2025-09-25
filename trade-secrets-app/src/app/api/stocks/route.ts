import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const country = searchParams.get('country')
    const sector = searchParams.get('sector')
    const limit = parseInt(searchParams.get('limit') || '100')

    let query = supabase
      .from('stocks')
      .select(`
        *,
        holdings (
          *,
          politician:politicians(*)
        )
      `)
      .order('name', { ascending: true })
      .limit(limit)

    if (search) {
      query = query.or(`name.ilike.%${search}%,ticker.ilike.%${search}%`)
    }

    if (country) {
      query = query.eq('country', country)
    }

    if (sector) {
      query = query.eq('sector', sector)
    }

    const { data: stocks, error } = await query

    // If table doesn't exist or other Supabase errors, return mock data
    if (error || !stocks) {
      console.warn('Supabase stocks query failed, using mock data:', error?.message)

      // Mock stock data
      const mockStocks = [
        {
          id: '1',
          ticker: 'AAPL',
          name: 'Apple Inc.',
          country: 'USA',
          sector: 'Technology',
          exchange: 'NASDAQ',
          holdings: []
        },
        {
          id: '2',
          ticker: 'MSFT',
          name: 'Microsoft Corporation',
          country: 'USA',
          sector: 'Technology',
          exchange: 'NASDAQ',
          holdings: []
        },
        {
          id: '3',
          ticker: 'GOOGL',
          name: 'Alphabet Inc.',
          country: 'USA',
          sector: 'Technology',
          exchange: 'NASDAQ',
          holdings: []
        },
        {
          id: '4',
          ticker: 'TSLA',
          name: 'Tesla, Inc.',
          country: 'USA',
          sector: 'Automotive',
          exchange: 'NASDAQ',
          holdings: []
        },
        {
          id: '5',
          ticker: 'RELIANCE',
          name: 'Reliance Industries Limited',
          country: 'India',
          sector: 'Conglomerate',
          exchange: 'NSE',
          holdings: []
        },
        {
          id: '6',
          ticker: 'TCS',
          name: 'Tata Consultancy Services',
          country: 'India',
          sector: 'Technology',
          exchange: 'NSE',
          holdings: []
        }
      ]

      let filteredStocks = mockStocks

      if (search) {
        filteredStocks = mockStocks.filter(s =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.ticker.toLowerCase().includes(search.toLowerCase())
        )
      }

      if (country) {
        filteredStocks = filteredStocks.filter(s => s.country === country)
      }

      if (sector) {
        filteredStocks = filteredStocks.filter(s => s.sector === sector)
      }

      return NextResponse.json(filteredStocks.slice(0, limit))
    }

    return NextResponse.json(stocks)
  } catch (error) {
    console.error('Error fetching stocks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stocks' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { data: stock, error } = await supabase
      .from('stocks')
      .insert([body])
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(stock, { status: 201 })
  } catch (error) {
    console.error('Error creating stock:', error)
    return NextResponse.json(
      { error: 'Failed to create stock' },
      { status: 500 }
    )
  }
}
