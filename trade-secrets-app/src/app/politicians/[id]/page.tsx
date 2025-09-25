import { notFound } from 'next/navigation'
import { PoliticianProfile } from '@/components/politician-profile'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function PoliticianPage({ params }: PageProps) {
  const { id } = await params

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/politicians/${id}`, {
      cache: 'no-store'
    })

    if (!response.ok) {
      notFound()
    }

    const politician = await response.json()

    return <PoliticianProfile politician={politician} />
  } catch (error) {
    console.error('Error fetching politician:', error)
    notFound()
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/politicians/${id}`, {
      cache: 'no-store'
    })

    if (!response.ok) {
      return {
        title: 'Politician Not Found'
      }
    }

    const politician = await response.json()

    return {
      title: `${politician.name} - Trade Secrets`,
      description: `View ${politician.name}'s investment portfolio and stock holdings from ${politician.country}`
    }
  } catch (_error) {
    return {
      title: 'Politician Not Found'
    }
  }
}
