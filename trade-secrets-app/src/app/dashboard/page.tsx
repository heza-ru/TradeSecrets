import { Dashboard } from '@/components/dashboard'

export default async function DashboardPage() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/dashboard`, {
      cache: 'no-store'
    })

    if (!response.ok) {
      throw new Error('Failed to fetch dashboard data')
    }

    const dashboardData = await response.json()

    return <Dashboard data={dashboardData} />
  } catch (error) {
    console.error('Error fetching dashboard:', error)
    return (
      <div className="container mx-auto py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
        <p className="text-muted-foreground">Unable to load dashboard data. Please try again later.</p>
      </div>
    )
  }
}

export const metadata = {
  title: 'Dashboard - Trade Secrets',
  description: 'View analytics and insights about politician investments and stock trends'
}
