import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const politicianId = searchParams.get('politicianId')
    const stockId = searchParams.get('stockId')
    const year = searchParams.get('year')

    let query = supabase
      .from('holdings')
      .select(`
        *,
        politician:politicians(*),
        stock:stocks(*)
      `)
      .order('year', { ascending: false })

    if (politicianId) {
      query = query.eq('politician_id', politicianId)
    }

    if (stockId) {
      query = query.eq('stock_id', stockId)
    }

    if (year) {
      query = query.eq('year', parseInt(year))
    }

    const { data: holdings, error } = await query

    if (error) {
      throw error
    }

    return NextResponse.json(holdings)
  } catch (error) {
    console.error('Error fetching holdings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch holdings' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { data: holding, error } = await supabase
      .from('holdings')
      .insert([body])
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(holding, { status: 201 })
  } catch (error) {
    console.error('Error creating holding:', error)
    return NextResponse.json(
      { error: 'Failed to create holding' },
      { status: 500 }
    )
  }
}
