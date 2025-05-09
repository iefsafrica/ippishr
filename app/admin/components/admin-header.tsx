"use client"

import { useState } from "react"
import { Menu, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePathname } from "next/navigation"
import NotificationsDropdown from "./notifications-dropdown"
import { useMobile } from "@/hooks/use-mobile"

export default function AdminHeader() {
  const [showSearch, setShowSearch] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const pathname = usePathname()
  const isMobile = useMobile()

  // Get page title from pathname
  const getPageTitle = () => {
    const path = pathname.split("/").filter(Boolean)
    if (path.length === 1) return "Dashboard"

    // Convert kebab-case to Title Case
    const pageName = path[path.length - 1]
    return pageName
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  return (
    <header className="bg-white border-b border-gray-200 py-3 px-4 flex items-center justify-between">
      <div className="flex items-center">
        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            className="mr-2 md:hidden"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>
        )}
        <h1 className="text-xl font-semibold text-gray-800">{getPageTitle()}</h1>
      </div>

      <div className="flex items-center space-x-2">
        {showSearch ? (
          <div className="relative">
            <Input type="search" placeholder="Search..." className="w-full md:w-[300px] pl-9" autoFocus />
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Button variant="ghost" size="icon" className="absolute right-1 top-1" onClick={() => setShowSearch(false)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Close search</span>
            </Button>
          </div>
        ) : (
          <Button variant="ghost" size="icon" onClick={() => setShowSearch(true)}>
            <Search className="h-5 w-5" />
            <span className="sr-only">Search</span>
          </Button>
        )}

        <NotificationsDropdown />

        <div className="h-8 w-8 rounded-full bg-green-600 text-white flex items-center justify-center">
          <span className="text-sm font-medium">US</span>
        </div>
      </div>
    </header>
  )
}
