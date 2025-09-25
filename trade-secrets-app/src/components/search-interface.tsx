"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search, Users, TrendingUp, MapPin, Globe, RefreshCw } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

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
  exchange?: string
}

export function SearchInterface() {
  const [query, setQuery] = useState("")
  const [politicians, setPoliticians] = useState<Politician[]>([])
  const [stocks, setStocks] = useState<Stock[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  const router = useRouter()

  const searchItems = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setPoliticians([])
      setStocks([])
      return
    }

    setIsLoading(true)
    try {
      const [politiciansRes, stocksRes] = await Promise.all([
        fetch(`/api/politicians?search=${encodeURIComponent(searchQuery)}&limit=6`),
        fetch(`/api/stocks?search=${encodeURIComponent(searchQuery)}&limit=6`)
      ])

      if (politiciansRes.ok) {
        const politiciansData = await politiciansRes.json()
        setPoliticians(politiciansData)
      }

      if (stocksRes.ok) {
        const stocksData = await stocksRes.json()
        setStocks(stocksData)
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchItems(query)
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [query])

  const handlePoliticianClick = (politician: Politician) => {
    router.push(`/politicians/${politician.id}`)
  }

  const handleStockClick = (stock: Stock) => {
    router.push(`/stocks/${stock.id}`)
  }

  return (
    <div className="w-full space-y-8">
      {/* Search Input with Animated Aurora Glow */}
      <div className="relative search-container">
        <Input
          placeholder="Ask anything..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-6 pr-16 py-10 text-xl rounded-3xl border border-border bg-background focus:border-primary/50 transition-all duration-300 focus:ring-0 focus:outline-none placeholder:text-muted-foreground text-foreground"
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <Button
            size="sm"
            className="rounded-full w-12 h-12 p-0 bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
          >
            <svg
              className="w-5 h-5 transition-transform duration-300 hover:rotate-90"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </Button>
        </div>
      </div>

      {/* Focus Options */}
      <div className="flex items-center justify-center mt-6 space-x-3">
        <Button
          variant="outline"
          size="sm"
          className="rounded-full px-4 py-2 text-sm border-border bg-card hover:bg-muted transition-all duration-200"
        >
          Focus
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full px-4 py-2 text-sm border-border bg-card hover:bg-muted transition-all duration-200"
        >
          Attach
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full px-4 py-2 text-sm border-border bg-card hover:bg-muted transition-all duration-200"
        >
          @testingcatalog
        </Button>
      </div>
    </div>
  )
}
