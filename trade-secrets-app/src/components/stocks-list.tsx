"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Users, TrendingUp, Building2 } from "lucide-react"

interface Stock {
  id: string
  ticker: string
  name: string
  country: string
  sector?: string
  industry?: string
  exchange?: string
  holdings: Array<{
    politician: {
      id: string
      name: string
      country: string
      party?: string
    }
    year: number
    value: number
  }>
}

interface StocksListProps {
  stocks: Stock[]
}

export function StocksList({ stocks: initialStocks }: StocksListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCountry, setSelectedCountry] = useState("all")
  const [selectedSector, setSelectedSector] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const router = useRouter()

  const countries = [...new Set(initialStocks.map(s => s.country))]
  const sectors = [...new Set(initialStocks.map(s => s.sector).filter(Boolean))]

  const filteredStocks = initialStocks
    .filter(stock => {
      const matchesSearch = stock.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           stock.ticker.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           stock.sector?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCountry = selectedCountry === "all" || stock.country === selectedCountry
      const matchesSector = selectedSector === "all" || stock.sector === selectedSector
      return matchesSearch && matchesCountry && matchesSector
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "ticker":
          return a.ticker.localeCompare(b.ticker)
        case "country":
          return a.country.localeCompare(b.country)
        case "value":
          const aValue = a.holdings.reduce((sum, h) => sum + h.value, 0)
          const bValue = b.holdings.reduce((sum, h) => sum + h.value, 0)
          return bValue - aValue
        case "investors":
          return b.holdings.length - a.holdings.length
        default:
          return 0
      }
    })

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
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">All Stocks</h1>
        <p className="text-muted-foreground">
          Browse {initialStocks.length} stocks and see which politicians are invested
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search stocks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Countries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {countries.map(country => (
                  <SelectItem key={country} value={country}>{country}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSector} onValueChange={setSelectedSector}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Sectors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sectors</SelectItem>
                {sectors.map(sector => (
                  <SelectItem key={sector} value={sector}>{sector}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="ticker">Ticker</SelectItem>
                <SelectItem value="country">Country</SelectItem>
                <SelectItem value="value">Total Investment</SelectItem>
                <SelectItem value="investors">Investor Count</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredStocks.length} of {initialStocks.length} stocks
      </div>

      {/* Stocks List */}
      <div className="space-y-4">
        {filteredStocks.map((stock) => {
          const totalValue = stock.holdings.reduce((sum, holding) => sum + holding.value, 0)
          const investorCount = stock.holdings.length
          const uniquePoliticians = new Set(stock.holdings.map(h => h.politician.id)).size

          return (
            <Card
              key={stock.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/stocks/${stock.id}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center space-x-3">
                      <h2 className="text-xl font-semibold">{stock.name}</h2>
                      <Badge variant="outline" className="text-sm px-2 py-1">
                        {stock.ticker}
                      </Badge>
                      <Badge variant="secondary">{stock.country}</Badge>
                      {stock.sector && (
                        <Badge variant="outline">{stock.sector}</Badge>
                      )}
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      {stock.exchange && <span>{stock.exchange}</span>}
                      {stock.industry && <span>{stock.industry}</span>}
                    </div>

                    <div className="flex items-center space-x-6 text-sm">
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="font-semibold">{formatValue(totalValue)}</span>
                        <span className="text-muted-foreground">Total Investment</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4 text-blue-600" />
                        <span className="font-semibold">{uniquePoliticians}</span>
                        <span className="text-muted-foreground">politicians</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Building2 className="h-4 w-4 text-purple-600" />
                        <span className="font-semibold">{investorCount}</span>
                        <span className="text-muted-foreground">total holdings</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredStocks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No stocks found matching your criteria.</p>
        </div>
      )}
    </div>
  )
}
