import { notFound } from 'next/navigation'
import { StockProfile } from '@/components/stock-profile'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function StockPage({ params }: PageProps) {
  const { id } = await params

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/stocks/${id}`, {
      cache: 'no-store'
    })

    if (!response.ok) {
      notFound()
    }

    const stock = await response.json()

    return <StockProfile stock={stock} />
  } catch (error) {
    console.error('Error fetching stock:', error)
    notFound()
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/stocks/${id}`, {
      cache: 'no-store'
    })

    if (!response.ok) {
      return {
        title: 'Stock Not Found'
      }
    }

    const stock = await response.json()

    return {
      title: `${stock.name} (${stock.ticker}) - Trade Secrets`,
      description: `See which politicians are invested in ${stock.name} stock`
    }
  } catch (_error) {
    return {
      title: 'Stock Not Found'
    }
  }
}
