import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data: politiciansData, error: politiciansError } = await supabase
      .from('politicians')
      .select(`
        *,
        holdings!inner(*)
      `)

    if (politiciansError) throw politiciansError

    // Calculate total value per politician
    const politiciansWithValue = politiciansData.map(politician => ({
      ...politician,
      totalValue: politician.holdings.reduce((sum, holding) => sum + holding.value, 0)
    })).filter(p => p.totalValue > 0)
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 10)

    // Get all stocks with their holdings
    const { data: stocksData, error: stocksError } = await supabase
      .from('stocks')
      .select(`
        *,
        holdings(*)
      `)

    if (stocksError) throw stocksError

    const stocksWithValue = stocksData.map(stock => ({
      ...stock,
      totalValue: stock.holdings.reduce((sum, holding) => sum + holding.value, 0),
      investorCount: new Set(stock.holdings.map(h => h.politician_id)).size
    })).filter(s => s.totalValue > 0)
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 10)

    // Get sector breakdown - we'll need to aggregate this manually
    const sectorMap = new Map()

    stocksData.forEach(stock => {
      if (stock.sector) {
        const key = `${stock.sector}-${stock.country}`
        const totalValue = stock.holdings.reduce((sum, holding) => sum + holding.value, 0)

        if (sectorMap.has(key)) {
          sectorMap.set(key, {
            sector: stock.sector,
            country: stock.country,
            totalValue: sectorMap.get(key).totalValue + totalValue
          })
        } else {
          sectorMap.set(key, {
            sector: stock.sector,
            country: stock.country,
            totalValue: totalValue
          })
        }
      }
    })

    const topSectors = Array.from(sectorMap.values())
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 10)

    // Get country breakdown
    const countryMap = new Map()

    politiciansData.forEach(politician => {
      if (politician.country) {
        const totalValue = politician.holdings.reduce((sum, holding) => sum + holding.value, 0)

        if (countryMap.has(politician.country)) {
          countryMap.set(politician.country, {
            country: politician.country,
            totalValue: countryMap.get(politician.country).totalValue + totalValue
          })
        } else {
          countryMap.set(politician.country, {
            country: politician.country,
            totalValue: totalValue
          })
        }
      }
    })

    const topCountries = Array.from(countryMap.values())
      .sort((a, b) => b.totalValue - a.totalValue)

    // Get counts
    const { count: totalPoliticians } = await supabase
      .from('politicians')
      .select('*', { count: 'exact', head: true })

    const { count: totalStocks } = await supabase
      .from('stocks')
      .select('*', { count: 'exact', head: true })

    const { count: totalHoldings } = await supabase
      .from('holdings')
      .select('*', { count: 'exact', head: true })

    return NextResponse.json({
      topPoliticians: politiciansWithValue,
      topStocks: stocksWithValue,
      topSectors,
      topCountries,
      totalPoliticians: totalPoliticians || 0,
      totalStocks: totalStocks || 0,
      totalHoldings: totalHoldings || 0
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}
