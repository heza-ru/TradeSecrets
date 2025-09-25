import { PoliticiansList } from '@/components/politicians-list'

export default async function PoliticiansPage() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/politicians?limit=100`, {
      cache: 'no-store'
    })

    if (!response.ok) {
      throw new Error('Failed to fetch politicians')
    }

    const politicians = await response.json()

    return <PoliticiansList politicians={politicians} />
  } catch (error) {
    console.error('Error fetching politicians:', error)
    return (
      <div className="container mx-auto py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Politicians</h1>
        <p className="text-muted-foreground">Unable to load politicians data. Please try again later.</p>
      </div>
    )
  }
}

export const metadata = {
  title: 'Politicians - Trade Secrets',
  description: 'Browse all politicians and their investment portfolios'
}
