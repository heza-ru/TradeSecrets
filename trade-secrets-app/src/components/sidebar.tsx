"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, BarChart3, Users, TrendingUp, Database, ChevronLeft, ChevronRight } from "lucide-react"

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()

  const navItems = [
    {
      title: "Search",
      href: "/",
      icon: Search,
      description: "Find politicians and stocks"
    },
    {
      title: "Politicians",
      href: "/politicians",
      icon: Users,
      description: "Browse all politicians"
    },
    {
      title: "Stocks",
      href: "/stocks",
      icon: TrendingUp,
      description: "Browse all stocks"
    },
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: BarChart3,
      description: "View analytics and insights"
    }
  ]

  return (
    <div className={cn(
      "h-full transition-all duration-300 bg-background",
      className,
      isCollapsed ? "w-16" : "w-64"
    )}>
      <div className="flex h-full flex-col">
        <div className={cn("p-6 transition-all duration-300", isCollapsed ? "p-4" : "")}>
          <div className="flex items-center justify-between mb-8">
            <Link href="/" className={cn("flex items-center space-x-3", isCollapsed && "justify-center")}>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-lg">
                TS
              </div>
              {!isCollapsed && (
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold text-foreground">Trade Secrets</h1>
                </div>
              )}
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="text-muted-foreground hover:bg-muted rounded-lg"
            >
              {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
          </div>

          {!isCollapsed && (
            <div className="mb-6">
              <Button
                className="w-full justify-start text-left font-normal h-12 rounded-xl transition-all duration-200 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <span className="mr-3">+</span>
                New Thread
              </Button>
            </div>
          )}

          <nav className={cn("space-y-1", isCollapsed && "flex flex-col items-center")}>
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "transition-all duration-200 rounded-lg",
                      isCollapsed
                        ? "w-10 h-10 justify-center p-0"
                        : "w-full justify-start text-left font-normal h-10",
                      isActive
                        ? "bg-secondary text-secondary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
                    {!isCollapsed && item.title}
                  </Button>
                </Link>
              )
            })}
          </nav>

          {!isCollapsed && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-card-foreground mb-3">Library&apos;</h3>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">How many r's are in the wo</div>
                <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">prompting guide</div>
                <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">What cursor editor uses for</div>
                <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">Is chatgpt available in Russi</div>
                <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">github python agent framew</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
