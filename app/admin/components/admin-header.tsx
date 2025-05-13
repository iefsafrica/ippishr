"use client"

import { useState, useEffect } from "react"
import { Menu, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { NotificationsDropdown } from "./notifications-dropdown"
import { useMobile } from "@/hooks/use-mobile"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function AdminHeader() {
  const { toggleSidebar } = useMobile()
  const [showSearch, setShowSearch] = useState(false)
  const [username, setUsername] = useState("Admin")
  const [userInitial, setUserInitial] = useState("A")
  const pathname = usePathname()

  // Get current page title from pathname
  const getPageTitle = () => {
    if (pathname === "/admin") return "Dashboard"

    // Remove /admin/ from pathname and capitalize
    const path = pathname.replace("/admin/", "")

    // Handle nested routes
    if (path.includes("/")) {
      const segments = path.split("/")
      return segments.map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1)).join(" / ")
    }

    return path.charAt(0).toUpperCase() + path.slice(1)
  }

  useEffect(() => {
    // Fetch user data
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/admin/auth/me")
        const data = await response.json()

        if (data.success && data.user) {
          setUsername(data.user.username || "Admin")

          // Set user initial for avatar
          if (data.user.username) {
            setUserInitial(data.user.username.charAt(0).toUpperCase())
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error)
      }
    }

    fetchUserData()
  }, [])

  return (
    <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-4 sticky top-0 z-10">
      <div className="flex items-center">
        <Button variant="ghost" size="icon" onClick={toggleSidebar} className="mr-2 md:hidden">
          <Menu className="h-5 w-5" />
        </Button>

        <div className="hidden md:block">
          <h1 className="text-lg font-semibold text-gray-900">{getPageTitle()}</h1>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {showSearch ? (
          <div className="relative">
            <Input
              type="search"
              placeholder="Search..."
              className="w-full md:w-[200px] pl-8"
              autoFocus
              onBlur={() => setShowSearch(false)}
            />
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSearch(true)}
            className="text-gray-500 hover:text-gray-700"
          >
            <Search className="h-5 w-5" />
          </Button>
        )}

        <NotificationsDropdown />

        <div className="relative">
          <Link href="/admin/settings" className="flex items-center">
            <Avatar className="h-8 w-8">
              <AvatarImage src="/placeholder.svg" alt={username} />
              <AvatarFallback className="bg-[#008751] text-white">{userInitial}</AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>
    </header>
  )
}
