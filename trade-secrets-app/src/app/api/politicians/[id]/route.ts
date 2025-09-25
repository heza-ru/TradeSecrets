import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const { data: politician, error } = await supabase
      .from('politicians')
      .select(`
        *,
        holdings (
          *,
          stock:stocks(*)
        )
      `)
      .eq('id', id)
      .single()

    if (error || !politician) {
      return NextResponse.json(
        { error: 'Politician not found' },
        { status: 404 }
      )
    }

    // Aggregate portfolio by stock
    const portfolio = politician.holdings.reduce((acc: Record<string, { stock: any; totalValue: number; totalQuantity: number; years: number[] }>, holding) => {
      const stockId = holding.stock.id
      if (!acc[stockId]) {
        acc[stockId] = {
          stock: holding.stock,
          totalValue: 0,
          totalQuantity: 0,
          years: []
        }
      }

      acc[stockId].totalValue += holding.value
      if (holding.quantity) {
        acc[stockId].totalQuantity += holding.quantity
      }
      acc[stockId].years.push(holding.year)

      return acc
    }, {} as Record<string, { stock: any; totalValue: number; totalQuantity: number; years: number[] }>)

    const portfolioData = Object.values(portfolio)

    return NextResponse.json({
      ...politician,
      portfolio: portfolioData
    })
  } catch (error) {
    console.error('Error fetching politician:', error)
    return NextResponse.json(
      { error: 'Failed to fetch politician' },
      { status: 500 }
    )
  }
}
