"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { Menu, Search, User, Settings, LogOut, ChevronDown, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { NotificationsDropdown } from "./notifications-dropdown"
import { useMobile } from "@/hooks/use-mobile"
import { useAuth } from "@/lib/auth-context"

// Import the user profile components
import UserProfile from "./user-profile"
import ChangePassword from "./change-password"

interface PageInfo {
  title: string
  description?: string
}

export function AdminHeader() {
  const pathname = usePathname() || ""
  const { isMobile, toggleSidebar } = useMobile()
  const [showSearch, setShowSearch] = useState(false)
  const { user, logout } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [pageInfo, setPageInfo] = useState<PageInfo>({ title: "Dashboard" })
  const [loading, setLoading] = useState(true)

  // Monitor scroll position to add shadow on scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Fetch page info from the backend
  useEffect(() => {
    const fetchPageInfo = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/admin/page-info?path=${encodeURIComponent(pathname)}`)

        if (!response.ok) {
          throw new Error("Failed to fetch page info")
        }

        const data = await response.json()
        setPageInfo(data)
      } catch (error) {
        console.error("Error fetching page info:", error)
        // Fallback to default page title based on pathname
        setPageInfo({ title: getDefaultPageTitle(pathname) })
      } finally {
        setLoading(false)
      }
    }

    fetchPageInfo()
  }, [pathname])

  // State for dialogs
  const [showProfileDialog, setShowProfileDialog] = useState(false)
  const [showPasswordDialog, setShowPasswordDialog] = useState(false)

  // Get user initials for avatar fallback
  const getUserInitials = () => {
    if (!user || !user.name) return "U"
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  // Get default page title based on pathname
  const getDefaultPageTitle = (path: string) => {
    if (path === "/admin") return "Dashboard"
    if (path === "/admin/employees") return "Employees"
    if (path === "/admin/pending") return "Pending Registrations"
    if (path === "/admin/documents") return "Documents"
    if (path === "/admin/reports") return "Reports"
    if (path === "/admin/settings") return "Settings"
    if (path === "/admin/backup") return "Backup & Restore"
    if (path === "/admin/import") return "Import Data"
    if (path === "/admin/help") return "Help & Support"
    if (path.startsWith("/admin/hr-reports")) return "HR Reports"
    if (path.startsWith("/admin/core-hr")) return "Core HR"
    if (path.startsWith("/admin/performance")) return "Performance"
    if (path.startsWith("/admin/timesheets")) return "Timesheets"

    // Extract the last part of the path and capitalize it
    const segments = path.split("/")
    const lastSegment = segments[segments.length - 1]
    return lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1).replace(/-/g, " ")
  }

  return (
    <header
      className={`bg-white sticky top-0 z-30 transition-all duration-200 ${
        scrolled ? "border-b border-gray-200 shadow-sm" : "border-b border-gray-100"
      }`}
    >
      <div className="px-3 sm:px-4 lg:px-6 flex h-16 items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-500 hover:text-[#008751] hover:bg-[#008751]/5"
            onClick={toggleSidebar}
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle sidebar</span>
          </Button>
          <div className="relative h-8 w-8 overflow-hidden rounded-full bg-[#008751] flex items-center justify-center">
            <Image src="/images/ippis-logo.jpeg" alt="IPPIS Logo" fill className="object-contain" />
          </div>
          <div className="flex flex-col">
            {loading ? (
              <>
                <div className="h-5 w-32 bg-gray-100 animate-pulse rounded"></div>
                <div className="h-3 w-48 bg-gray-50 animate-pulse rounded mt-1 hidden sm:block"></div>
              </>
            ) : (
              <>
                <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">{pageInfo.title}</h1>
                <p className="text-xs text-gray-500 hidden sm:block">
                  {pageInfo.description || "Integrated Personnel and Payroll Information System"}
                </p>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          {showSearch ? (
            <div className="absolute inset-0 z-40 flex items-center px-3 sm:px-4 lg:px-6 bg-white h-16">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="search"
                  placeholder="Search..."
                  className="w-full bg-gray-50 border-gray-200 pl-8 focus-visible:ring-[#008751] text-gray-900 rounded-full"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSearch(false)}
                className="ml-2 text-gray-500 hover:text-[#008751] hover:bg-[#008751]/5"
              >
                <X className="h-5 w-5" />
                <span className="sr-only">Close search</span>
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSearch(true)}
              className="text-gray-500 hover:text-[#008751] hover:bg-[#008751]/5"
            >
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Button>
          )}

          <NotificationsDropdown />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="rounded-full flex items-center gap-2 px-1 sm:px-2 hover:bg-[#008751]/5"
              >
                <Avatar className="h-8 w-8 border-2 border-[#008751]/10">
                  <AvatarImage
                    src={`https://ui-avatars.com/api/?name=${user?.name || "User"}&background=008751&color=fff`}
                    alt={user?.name || "User"}
                  />
                  <AvatarFallback className="bg-[#008751]/10 text-[#008751]">{getUserInitials()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-start text-left hidden sm:flex">
                  <span className="text-sm font-medium text-gray-900">{user?.name || "User"}</span>
                  <span className="text-xs text-gray-500">Administrator</span>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-500 hidden sm:block" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-2">
              <div className="flex items-center justify-start gap-3 p-2 border-b border-gray-100 pb-2 mb-1">
                <Avatar className="h-10 w-10">
                  <AvatarImage
                    src={`https://ui-avatars.com/api/?name=${user?.name || "User"}&background=008751&color=fff`}
                    alt={user?.name || "User"}
                  />
                  <AvatarFallback className="bg-[#008751]/10 text-[#008751]">{getUserInitials()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-0.5 leading-none">
                  {user && (
                    <>
                      <p className="font-semibold text-gray-900">{user.name || "User"}</p>
                      <p className="text-xs text-gray-500">{user.email || ""}</p>
                    </>
                  )}
                </div>
              </div>

              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  setShowProfileDialog(true)
                }}
                className="text-gray-700 font-medium rounded-md cursor-pointer flex items-center h-9 px-2 py-1.5 my-1 hover:bg-[#008751]/5 hover:text-[#008751]"
              >
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  setShowPasswordDialog(true)
                }}
                className="text-gray-700 font-medium rounded-md cursor-pointer flex items-center h-9 px-2 py-1.5 my-1 hover:bg-[#008751]/5 hover:text-[#008751]"
              >
                <Settings className="mr-2 h-4 w-4" />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem
                onClick={() => {
                  if (logout) logout()
                }}
                className="text-gray-700 font-medium rounded-md cursor-pointer flex items-center h-9 px-2 py-1.5 my-1 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Profile Dialog */}
      <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-gray-900 font-bold">Edit Profile</DialogTitle>
          </DialogHeader>
          <UserProfile onClose={() => setShowProfileDialog(false)} user={user} />
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-gray-900 font-bold">Change Password</DialogTitle>
          </DialogHeader>
          <ChangePassword onClose={() => setShowPasswordDialog(false)} userId={user?.id} />
        </DialogContent>
      </Dialog>
    </header>
  )
}
