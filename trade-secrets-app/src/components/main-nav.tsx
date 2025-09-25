"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Search, BarChart3, Users, TrendingUp } from "lucide-react"

export function MainNav() {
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
    <nav className="flex items-center space-x-4 lg:space-x-6">
      {navItems.map((item) => {
        const Icon = item.icon
        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={pathname === item.href ? "default" : "ghost"}
              className={cn(
                "flex items-center space-x-2",
                pathname === item.href && "bg-primary text-primary-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline-block">{item.title}</span>
            </Button>
          </Link>
        )
      })}
    </nav>
  )
}
