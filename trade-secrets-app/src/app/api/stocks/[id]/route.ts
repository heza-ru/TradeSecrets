import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const { data: stock, error } = await supabase
      .from('stocks')
      .select(`
        *,
        holdings (
          *,
          politician:politicians(*)
        )
      `)
      .eq('id', id)
      .single()

    if (error || !stock) {
      return NextResponse.json(
        { error: 'Stock not found' },
        { status: 404 }
      )
    }

    // Aggregate by politician
    const investors = stock.holdings.reduce((acc: Record<string, { politician: any; totalValue: number; totalQuantity: number; years: number[] }>, holding) => {
      const politicianId = holding.politician.id
      if (!acc[politicianId]) {
        acc[politicianId] = {
          politician: holding.politician,
          totalValue: 0,
          totalQuantity: 0,
          years: []
        }
      }

      acc[politicianId].totalValue += holding.value
      if (holding.quantity) {
        acc[politicianId].totalQuantity += holding.quantity
      }
      acc[politicianId].years.push(holding.year)

      return acc
    }, {} as Record<string, { politician: any; totalValue: number; totalQuantity: number; years: number[] }>)

    const investorsData = Object.values(investors)

    return NextResponse.json({
      ...stock,
      investors: investorsData
    })
  } catch (error) {
    console.error('Error fetching stock:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stock' },
      { status: 500 }
    )
  }
}
