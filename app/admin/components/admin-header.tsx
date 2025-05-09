"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { Menu, Search, User, Settings, LogOut } from "lucide-react"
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
import Image from "next/image"

// Import the user profile components
import UserProfile from "./user-profile"
import ChangePassword from "./change-password"

export function AdminHeader() {
  const pathname = usePathname() || ""
  const { isMobile, toggleSidebar } = useMobile()
  const [showSearch, setShowSearch] = useState(false)
  const { user, logout } = useAuth()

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

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
        <div className="flex items-center">
          {isMobile && (
            <Button variant="ghost" size="icon" className="mr-2" onClick={toggleSidebar}>
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle sidebar</span>
            </Button>
          )}
          <div className="relative h-10 w-10 overflow-hidden rounded-md mr-2">
            <Image src="/images/ippis-logo.jpeg" alt="IPPIS Logo" fill className="object-contain" />
          </div>
          <h1 className="text-lg font-bold text-black">
            {pathname === "/admin" && "Dashboard"}
            {pathname === "/admin/employees" && "Employees"}
            {pathname === "/admin/pending" && "Pending Registrations"}
            {pathname === "/admin/documents" && "Documents"}
            {pathname === "/admin/reports" && "Reports"}
            {pathname === "/admin/settings" && "Settings"}
            {pathname === "/admin/backup" && "Backup & Restore"}
            {pathname === "/admin/import" && "Import Data"}
            {pathname === "/admin/help" && "Help & Support"}
            {pathname.startsWith("/admin/hr-reports") && "HR Reports"}
            {pathname.startsWith("/admin/core-hr") && "Core HR"}
            {pathname.startsWith("/admin/performance") && "Performance"}
            {pathname.startsWith("/admin/timesheets") && "Timesheets"}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {showSearch ? (
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-black" />
              <Input
                type="search"
                placeholder="Search..."
                className="w-full bg-white pl-8 focus-visible:ring-primary text-black"
                autoFocus
                onBlur={() => setShowSearch(false)}
              />
            </div>
          ) : (
            <Button variant="ghost" size="icon" onClick={() => setShowSearch(true)}>
              <Search className="h-5 w-5 text-black" />
              <span className="sr-only">Search</span>
            </Button>
          )}

          <NotificationsDropdown />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={`https://ui-avatars.com/api/?name=${user?.name || "User"}&background=random`}
                    alt={user?.name || "User"}
                  />
                  <AvatarFallback>{getUserInitials()}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <div className="flex items-center justify-start gap-2 p-2">
                <div className="flex flex-col space-y-1 leading-none">
                  {user && (
                    <>
                      <p className="font-bold text-black">{user.name || "User"}</p>
                      <p className="w-[200px] truncate text-sm text-black">{user.email || ""}</p>
                    </>
                  )}
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  setShowProfileDialog(true)
                }}
                className="text-black font-medium"
              >
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  setShowPasswordDialog(true)
                }}
                className="text-black font-medium"
              >
                <Settings className="mr-2 h-4 w-4" />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  if (logout) logout()
                }}
                className="text-black font-medium"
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
            <DialogTitle className="text-black font-bold">Edit Profile</DialogTitle>
          </DialogHeader>
          <UserProfile onClose={() => setShowProfileDialog(false)} user={user} />
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-black font-bold">Change Password</DialogTitle>
          </DialogHeader>
          <ChangePassword onClose={() => setShowPasswordDialog(false)} userId={user?.id} />
        </DialogContent>
      </Dialog>
    </header>
  )
}
