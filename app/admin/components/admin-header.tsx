"use client"

import { useState, useEffect } from "react"
import { Search, Settings, User, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NotificationsDropdown } from "./notifications-dropdown"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UserProfileService } from "../services/user-profile-service"
import type { AdminUser } from "@/types/admin-database"
import { UserProfile } from "./user-profile"
import { ChangePassword } from "./change-password"

// Export as named export only, not both named and default
export function AdminHeader() {
  const [showSearch, setShowSearch] = useState(false)
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showProfileDialog, setShowProfileDialog] = useState(false)
  const [showPasswordDialog, setShowPasswordDialog] = useState(false)

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const userData = await UserProfileService.getCurrentUser()
        setUser(userData)
      } catch (error) {
        console.error("Failed to fetch user profile:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserProfile()
  }, [])

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  const handleLogout = () => {
    window.location.href = "/admin/logout"
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <div className="flex flex-1 items-center gap-4 md:gap-6">
        {showSearch ? (
          <div className="flex-1">
            <form className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
              />
            </form>
          </div>
        ) : (
          <div className="flex-1">
            <h1 className="font-semibold text-lg md:text-xl">IPPIS Admin Portal</h1>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setShowSearch(!showSearch)}>
            <Search className="h-4 w-4" />
            <span className="sr-only">Search</span>
          </Button>
          <NotificationsDropdown />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  {user?.fullName && (
                    <AvatarImage
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=random`}
                      alt={user.fullName}
                    />
                  )}
                  <AvatarFallback>
                    {isLoading ? "..." : user?.fullName ? getInitials(user.fullName) : "AU"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{isLoading ? "Loading..." : user?.fullName || "My Account"}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  setShowProfileDialog(true)
                }}
              >
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  setShowPasswordDialog(true)
                }}
              >
                <Settings className="mr-2 h-4 w-4" />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  handleLogout()
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

{
  /* Profile Dialog */
}
{
  /* @ts-expect-error */
}
{
  typeof window !== "undefined" && user && showProfileDialog && (
    <UserProfile isOpen={showProfileDialog} onClose={() => setShowProfileDialog(false)} />
  )
}

{
  /* Change Password Dialog */
}
{
  /* @ts-expect-error */
}
{
  typeof window !== "undefined" && user && showPasswordDialog && (
    <ChangePassword isOpen={showPasswordDialog} onClose={() => setShowPasswordDialog(false)} userId={user.id} />
  )
}
