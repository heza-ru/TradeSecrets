import { SearchInterface } from "@/components/search-interface"
import { Card, CardContent } from "@/components/ui/card"
import { StockWidget, StockTicker } from "@/components/stock-widget"
import { ApiStatus } from "@/components/api-status"
import { DebugPanel } from "@/components/debug-panel"
import { Users, Globe } from "lucide-react"

export default function Home() {
  return (
    <div className="flex flex-col h-full">
      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-4xl mx-auto mb-8">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-foreground">
          Trade Secrets
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Track and analyze politician investments in stocks across India and the U.S.
          Monitor transparency in political finance and investment activities.
        </p>
      </div>

      {/* Search Interface */}
      <div className="w-full max-w-4xl mx-auto mb-8">
        <SearchInterface />
      </div>

      {/* Live Stock Market Data - Takes up remaining space */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full space-y-8">
          {/* Market Overview */}
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">Politician Investment Tracker</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Track politicians&apos; stock portfolios and investment activities across India and the U.S.
            </p>
            <ApiStatus />
          </div>

          {/* Stock Ticker - Popular stocks among politicians */}
          <StockTicker symbols={['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'AMZN', 'META', 'NVDA', 'JPM', 'GS', 'BAC']} compact />

          {/* Major Market Indices */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
            <StockWidget symbol="SPY" showPrice showChange showVolume={false} />
            <StockWidget symbol="QQQ" showPrice showChange showVolume={false} />
            <StockWidget symbol="IWM" showPrice showChange showVolume={false} />
            <StockWidget symbol="VTI" showPrice showChange showVolume={false} />
          </div>

          {/* Featured Stocks - Politician Holdings */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            <StockWidget symbol="AAPL" showPrice showChange showVolume />
            <StockWidget symbol="MSFT" showPrice showChange showVolume />

            {/* Debug Panel - Shows in third column on large screens */}
            <div className="md:col-span-2 lg:col-span-1">
              <DebugPanel />
            </div>

            {/* Politician Disclosure Tracker */}
            <Card className="rounded-2xl border border-border bg-card hover:bg-muted/50 transition-all duration-300 cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2 text-card-foreground">Politician Disclosures</h3>
                    <p className="text-sm text-muted-foreground">Track politician stock transactions and disclosures</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Transparency Index */}
            <Card className="rounded-2xl border border-border bg-card hover:bg-muted/50 transition-all duration-300 cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-green-600 flex items-center justify-center">
                    <Globe className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2 text-card-foreground">Transparency Index</h3>
                    <p className="text-sm text-muted-foreground">Monitor political transparency in financial disclosures</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
