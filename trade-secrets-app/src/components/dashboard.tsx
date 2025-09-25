"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Users, TrendingUp, Building2, Globe, ArrowUpRight } from "lucide-react"

interface DashboardData {
  topPoliticians: Array<{
    id: string
    name: string
    country: string
    party?: string
    totalValue: number
  }>
  topStocks: Array<{
    id: string
    name: string
    ticker: string
    country: string
    sector?: string
    totalValue: number
    investorCount: number
  }>
  topSectors: Array<{
    sector: string
    country: string
    totalValue: number
  }>
  topCountries: Array<{
    country: string
    totalValue: number
  }>
  totalPoliticians: number
  totalStocks: number
  totalHoldings: number
}

interface DashboardProps {
  data: DashboardData
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d']

export function Dashboard({ data }: DashboardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const formatValue = (value: number) => {
    if (value >= 1000000000) {
      return `$${(value / 1000000000).toFixed(1)}B`
    } else if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return formatCurrency(value)
  }

  const pieData = data.topSectors.slice(0, 6).map((sector, index) => ({
    name: `${sector.sector} (${sector.country})`,
    value: sector.totalValue,
    color: COLORS[index % COLORS.length]
  }))

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Investment Dashboard</h1>
        <p className="text-muted-foreground">
          Analytics and insights about politician investments
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Politicians</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalPoliticians.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Users className="h-3 w-3 mr-1" />
              Across all countries
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Stocks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalStocks.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Building2 className="h-3 w-3 mr-1" />
              Unique investments
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Holdings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalHoldings.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1" />
              Investment records
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Countries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.topCountries.length}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Globe className="h-3 w-3 mr-1" />
              With tracked data
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="politicians" className="space-y-4">
        <TabsList>
          <TabsTrigger value="politicians">Top Politicians</TabsTrigger>
          <TabsTrigger value="stocks">Top Stocks</TabsTrigger>
          <TabsTrigger value="sectors">Sector Analysis</TabsTrigger>
          <TabsTrigger value="countries">Country Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="politicians" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Highest Portfolio Values</CardTitle>
              <CardDescription>Politicians with the largest disclosed investment portfolios</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.topPoliticians.slice(0, 10).map((politician, index) => (
                  <div key={politician.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-semibold">{politician.name}</h3>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Badge variant="outline">{politician.country}</Badge>
                          {politician.party && <span>{politician.party}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">{formatValue(politician.totalValue)}</div>
                      <div className="text-sm text-muted-foreground">Total Portfolio</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stocks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Most Popular Stocks</CardTitle>
              <CardDescription>Stocks with the highest total political investment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.topStocks.slice(0, 10).map((stock, index) => (
                  <div key={stock.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-sm font-semibold text-green-700">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-semibold">{stock.name}</h3>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Badge variant="outline">{stock.ticker}</Badge>
                          <Badge variant="secondary">{stock.country}</Badge>
                          {stock.sector && <span>{stock.sector}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">{formatValue(stock.totalValue)}</div>
                      <div className="text-sm text-muted-foreground">
                        {stock.investorCount} politicians
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sectors" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Sector Distribution</CardTitle>
                <CardDescription>Investment breakdown by sector</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatValue(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Sectors by Investment</CardTitle>
                <CardDescription>Sectors with highest political investment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.topSectors.slice(0, 8).map((sector, index) => (
                    <div key={`${sector.sector}-${sector.country}`} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10 text-xs font-semibold">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium">{sector.sector}</div>
                          <div className="text-sm text-muted-foreground">{sector.country}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{formatValue(sector.totalValue)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="countries" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Investment by Country</CardTitle>
              <CardDescription>Total political investment across different countries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.topCountries.map((country, index) => (
                  <div key={country.country} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-semibold">{country.country}</h3>
                        <div className="text-sm text-muted-foreground">
                          Ranked by total political investment
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold">{formatValue(country.totalValue)}</div>
                      <div className="text-sm text-muted-foreground">Total Investment</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
