import { StocksList } from '@/components/stocks-list'

export default async function StocksPage() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/stocks?limit=100`, {
      cache: 'no-store'
    })

    if (!response.ok) {
      throw new Error('Failed to fetch stocks')
    }

    const stocks = await response.json()

    return <StocksList stocks={stocks} />
  } catch (error) {
    console.error('Error fetching stocks:', error)
    return (
      <div className="container mx-auto py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Stocks</h1>
        <p className="text-muted-foreground">Unable to load stocks data. Please try again later.</p>
      </div>
    )
  }
}

export const metadata = {
  title: 'Stocks - Trade Secrets',
  description: 'Browse all stocks and see which politicians are invested in them'
}
