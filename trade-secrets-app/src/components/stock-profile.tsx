"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, Users, Building2, Globe, ExternalLink } from "lucide-react"

interface Politician {
  id: string
  name: string
  country: string
  party?: string
  position?: string
  state?: string
  constituency?: string
}

interface Stock {
  id: string
  ticker: string
  name: string
  country: string
  sector?: string
  industry?: string
  exchange?: string
  investors: Array<{
    politician: Politician
    totalValue: number
    totalQuantity: number
    years: number[]
  }>
}

interface StockProfileProps {
  stock: Stock
}

export function StockProfile({ stock }: StockProfileProps) {
  const totalInvestment = stock.investors.reduce((sum, investor) => sum + investor.totalValue, 0)
  const totalPoliticians = stock.investors.length
  const countries = [...new Set(stock.investors.map(investor => investor.politician.country))]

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
                <h1 className="text-3xl font-bold">{stock.name}</h1>
                <Badge variant="outline" className="text-lg px-3 py-1">
                  {stock.ticker}
                </Badge>
                <Badge variant="secondary">{stock.country}</Badge>
              </div>

              <div className="flex items-center space-x-4 text-muted-foreground">
                {stock.sector && <span>{stock.sector}</span>}
                {stock.industry && <span>{stock.industry}</span>}
                {stock.exchange && <span>{stock.exchange}</span>}
              </div>

              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <span className="text-lg font-semibold">{totalPoliticians}</span>
                  <span className="text-muted-foreground">Politicians Invested</span>
                </div>

                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <span className="text-lg font-semibold">{formatValue(totalInvestment)}</span>
                  <span className="text-muted-foreground">Total Political Investment</span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Tracked in {countries.join(', ')}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Investment Overview */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Top Investor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stock.investors
                .sort((a, b) => b.totalValue - a.totalValue)[0] && (
                <>
                  <div className="font-semibold">
                    {stock.investors.sort((a, b) => b.totalValue - a.totalValue)[0].politician.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {stock.investors.sort((a, b) => b.totalValue - a.totalValue)[0].politician.party} • {stock.investors.sort((a, b) => b.totalValue - a.totalValue)[0].politician.country}
                  </div>
                  <div className="text-lg font-bold text-green-600">
                    {formatValue(stock.investors.sort((a, b) => b.totalValue - a.totalValue)[0].totalValue)}
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Investment by Country</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {countries.map(country => {
                const countryInvestors = stock.investors.filter(inv => inv.politician.country === country)
                const countryTotal = countryInvestors.reduce((sum, inv) => sum + inv.totalValue, 0)
                return (
                  <div key={country} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{country}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {countryInvestors.length} politicians
                      </span>
                    </div>
                    <div className="font-semibold">
                      {formatValue(countryTotal)}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Politicians Invested */}
      <Card>
        <CardHeader>
          <CardTitle>Politicians Invested in {stock.ticker}</CardTitle>
          <CardDescription>
            {totalPoliticians} politicians have disclosed investments in this stock
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stock.investors
              .sort((a, b) => b.totalValue - a.totalValue)
              .map((investor, index) => (
                <div key={investor.politician.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                      <h3 className="font-semibold">{investor.politician.name}</h3>
                      <Badge variant="outline">{investor.politician.country}</Badge>
                      {investor.politician.party && (
                        <Badge variant="secondary">{investor.politician.party}</Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      {investor.politician.position && <span>{investor.politician.position}</span>}
                      {investor.politician.state && <span>{investor.politician.state}</span>}
                      <span>Years: {investor.years.sort().join(', ')}</span>
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="text-lg font-semibold">
                      {formatValue(investor.totalValue)}
                    </div>
                    {investor.totalQuantity > 0 && (
                      <div className="text-sm text-muted-foreground">
                        {investor.totalQuantity.toLocaleString()} shares
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
