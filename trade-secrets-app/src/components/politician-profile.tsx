"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, TrendingDown, MapPin, ExternalLink, Building2, DollarSign } from "lucide-react"

interface Stock {
  id: string
  ticker: string
  name: string
  country: string
  sector?: string
  exchange?: string
}

interface Politician {
  id: string
  name: string
  country: string
  party?: string
  position?: string
  state?: string
  constituency?: string
  sourceLink?: string
  portfolio: Array<{
    stock: Stock
    totalValue: number
    totalQuantity: number
    years: number[]
  }>
}

interface PoliticianProfileProps {
  politician: Politician
}

export function PoliticianProfile({ politician }: PoliticianProfileProps) {
  const [selectedYear, setSelectedYear] = useState<number | null>(null)

  const totalPortfolioValue = politician.portfolio.reduce((sum, item) => sum + item.totalValue, 0)
  const uniqueSectors = [...new Set(politician.portfolio.map(item => item.stock.sector).filter(Boolean))]

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const formatValue = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return formatCurrency(value)
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <h1 className="text-3xl font-bold">{politician.name}</h1>
                <Badge variant="outline" className="text-sm">
                  {politician.country}
                </Badge>
                {politician.party && (
                  <Badge variant="secondary">{politician.party}</Badge>
                )}
              </div>

              <div className="flex items-center space-x-4 text-muted-foreground">
                {politician.position && <span>{politician.position}</span>}
                {politician.state && (
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{politician.state}</span>
                  </div>
                )}
                {politician.constituency && <span>{politician.constituency}</span>}
              </div>

              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <span className="text-2xl font-bold text-green-600">
                  {formatValue(totalPortfolioValue)}
                </span>
                <span className="text-muted-foreground">Total Portfolio Value</span>
              </div>
            </div>

            {politician.sourceLink && (
              <Button variant="outline" asChild>
                <a href={politician.sourceLink} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Source
                </a>
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Portfolio Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center space-x-2">
              <Building2 className="h-5 w-5" />
              <span>Holdings</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{politician.portfolio.length}</div>
            <p className="text-sm text-muted-foreground">Unique stocks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Sectors</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniqueSectors.length}</div>
            <p className="text-sm text-muted-foreground">Different sectors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Top Sector</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">
              {uniqueSectors[0] || 'N/A'}
            </div>
            <p className="text-sm text-muted-foreground">Most invested sector</p>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Breakdown</CardTitle>
          <CardDescription>
            Detailed view of {politician.name}&apos;s stock investments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedYear?.toString() || "all"} onValueChange={(value) => setSelectedYear(value === "all" ? null : parseInt(value))}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">All Years</TabsTrigger>
              {Array.from(new Set(politician.portfolio.flatMap(item => item.years))).sort().reverse().slice(0, 5).map(year => (
                <TabsTrigger key={year} value={year.toString()}>{year}</TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              <div className="space-y-3">
                {politician.portfolio
                  .sort((a, b) => b.totalValue - a.totalValue)
                    .map((item) => (
                    <div key={item.stock.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold">{item.stock.name}</h3>
                          <Badge variant="outline">{item.stock.ticker}</Badge>
                          {item.stock.sector && (
                            <Badge variant="secondary">{item.stock.sector}</Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{item.stock.exchange}</span>
                          <span>{item.stock.country}</span>
                          <span>Years: {item.years.sort().join(', ')}</span>
                        </div>
                      </div>

                      <div className="text-right space-y-1">
                        <div className="text-lg font-semibold">
                          {formatValue(item.totalValue)}
                        </div>
                        {item.totalQuantity > 0 && (
                          <div className="text-sm text-muted-foreground">
                            {item.totalQuantity.toLocaleString()} shares
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </TabsContent>

            {Array.from(new Set(politician.portfolio.flatMap(item => item.years))).sort().reverse().slice(0, 5).map(year => (
              <TabsContent key={year} value={year.toString()}>
                <div className="space-y-3">
                  {politician.portfolio
                    .filter(item => item.years.includes(year))
                    .sort((a, b) => b.totalValue - a.totalValue)
                    .map((item) => (
                      <div key={item.stock.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="font-semibold">{item.stock.name}</h3>
                            <Badge variant="outline">{item.stock.ticker}</Badge>
                            {item.stock.sector && (
                              <Badge variant="secondary">{item.stock.sector}</Badge>
                            )}
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>{item.stock.exchange}</span>
                            <span>{item.stock.country}</span>
                          </div>
                        </div>

                        <div className="text-right space-y-1">
                          <div className="text-lg font-semibold">
                            {formatValue(item.totalValue)}
                          </div>
                          {item.totalQuantity > 0 && (
                            <div className="text-sm text-muted-foreground">
                              {item.totalQuantity.toLocaleString()} shares
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
