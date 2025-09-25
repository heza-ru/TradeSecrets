"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MapPin, DollarSign } from "lucide-react"

interface Politician {
  id: string
  name: string
  country: string
  party?: string
  position?: string
  state?: string
  constituency?: string
  sourceLink?: string
  holdings: Array<{
    stock: {
      id: string
      ticker: string
      name: string
      country: string
      sector?: string
    }
    year: number
    value: number
  }>
}

interface PoliticiansListProps {
  politicians: Politician[]
}

export function PoliticiansList({ politicians: initialPoliticians }: PoliticiansListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCountry, setSelectedCountry] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const router = useRouter()

  const countries = [...new Set(initialPoliticians.map(p => p.country))]

  const filteredPoliticians = initialPoliticians
    .filter(politician => {
      const matchesSearch = politician.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           politician.party?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCountry = selectedCountry === "all" || politician.country === selectedCountry
      return matchesSearch && matchesCountry
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "country":
          return a.country.localeCompare(b.country)
        case "value":
          const aValue = a.holdings.reduce((sum, h) => sum + h.value, 0)
          const bValue = b.holdings.reduce((sum, h) => sum + h.value, 0)
          return bValue - aValue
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
        <h1 className="text-3xl font-bold">All Politicians</h1>
        <p className="text-muted-foreground">
          Browse {initialPoliticians.length} politicians and their investment portfolios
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
                  placeholder="Search politicians..."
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

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="country">Country</SelectItem>
                <SelectItem value="value">Portfolio Value</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredPoliticians.length} of {initialPoliticians.length} politicians
      </div>

      {/* Politicians List */}
      <div className="space-y-4">
        {filteredPoliticians.map((politician) => {
          const totalValue = politician.holdings.reduce((sum, holding) => sum + holding.value, 0)
          const stockCount = politician.holdings.length

          return (
            <Card
              key={politician.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/politicians/${politician.id}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center space-x-3">
                      <h2 className="text-xl font-semibold">{politician.name}</h2>
                      <Badge variant="outline">{politician.country}</Badge>
                      {politician.party && (
                        <Badge variant="secondary">{politician.party}</Badge>
                      )}
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      {politician.position && <span>{politician.position}</span>}
                      {politician.state && (
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3" />
                          <span>{politician.state}</span>
                        </div>
                      )}
                      {politician.constituency && <span>{politician.constituency}</span>}
                    </div>

                    <div className="flex items-center space-x-6 text-sm">
                      <div className="flex items-center space-x-1">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="font-semibold">{formatValue(totalValue)}</span>
                        <span className="text-muted-foreground">Portfolio Value</span>
                      </div>
                      <div>
                        <span className="font-semibold text-foreground">{stockCount}</span>
                <span className="text-muted-foreground"> stocks</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredPoliticians.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No politicians found matching your criteria.</p>
        </div>
      )}
    </div>
  )
}
