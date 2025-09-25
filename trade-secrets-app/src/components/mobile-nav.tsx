"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Search, BarChart3, Users, TrendingUp, Menu, Database } from "lucide-react"

export function MobileNav() {
  const [open, setOpen] = useState(false)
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
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="lg:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 bg-background">
                <div className="flex h-full flex-col">
                  <div className="p-6">
                    <Link href="/" className="flex items-center space-x-3 mb-8" onClick={() => setOpen(false)}>
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-lg">
                        TS
                      </div>
                      <div className="flex flex-col">
                        <h1 className="text-lg font-semibold text-foreground">Trade Secrets</h1>
                      </div>
                    </Link>

                    <div className="mb-6">
                      <Button
                        className="w-full justify-start text-left font-normal h-12 rounded-xl transition-all duration-200 bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        <span className="mr-3">+</span>
                        New Thread
                      </Button>
                    </div>

                    <nav className="space-y-1">
                      {navItems.map((item) => {
                        const Icon = item.icon
                        const isActive = pathname === item.href
                        return (
                          <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                            <Button
                              variant="ghost"
                              className={cn(
                                "w-full justify-start text-left font-normal h-10 rounded-lg transition-all duration-200",
                                isActive
                                  ? "bg-secondary text-secondary-foreground"
                                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                              )}
                            >
                              <Icon className="mr-3 h-4 w-4" />
                              {item.title}
                            </Button>
                          </Link>
                        )
                      })}
                    </nav>

                    <div className="mt-8">
                      <h3 className="text-sm font-semibold text-foreground mb-3">Library&apos;</h3>
                      <div className="space-y-1">
                        <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">How many r's are in the wo</div>
                        <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">prompting guide</div>
                        <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">What cursor editor uses for</div>
                        <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">Is chatgpt available in Russi</div>
                        <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1">github python agent framew</div>
                      </div>
                    </div>
                  </div>
                </div>
              </SheetContent>
    </Sheet>
  )
}
