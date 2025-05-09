"use client"

import { useState, useEffect } from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { NotificationItem } from "./notification-item"

// Define a simple notification type for now
type Notification = {
  id: string
  title: string
  message: string
  type: string
  read: boolean
  createdAt: string
}

export function NotificationsDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Count unread notifications
  const unreadCount = notifications.filter((n) => !n.read).length

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true)
        // For now, just use mock data
        // In a real implementation, this would be an API call
        const mockNotifications: Notification[] = [
          {
            id: "1",
            title: "New Registration",
            message: "A new employee has registered",
            type: "registration",
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: "2",
            title: "Document Uploaded",
            message: "New documents have been uploaded",
            type: "document",
            read: true,
            createdAt: new Date(Date.now() - 3600000).toISOString(),
          },
        ]

        setNotifications(mockNotifications)
        setError(null)
      } catch (err) {
        console.error("Error fetching notifications:", err)
        setError("Failed to load notifications")
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()
  }, [])

  // Mark a notification as read
  const markAsRead = async (id: string) => {
    try {
      // In a real implementation, this would be an API call
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    } catch (err) {
      console.error("Error marking notification as read:", err)
    }
  }

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      // In a real implementation, this would be an API call
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch (err) {
      console.error("Error marking all notifications as read:", err)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-black" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
              {unreadCount}
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span className="text-black font-bold">Notifications</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-0 text-xs text-blue-600 font-medium"
              onClick={markAllAsRead}
            >
              Mark all as read
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {loading ? (
          <div className="p-4 text-center text-sm text-black">Loading notifications...</div>
        ) : error ? (
          <div className="p-4 text-center text-sm text-red-600 font-medium">{error}</div>
        ) : notifications.length === 0 ? (
          <div className="p-4 text-center text-sm text-black font-medium">No notifications</div>
        ) : (
          <DropdownMenuGroup>
            {notifications.map((notification) => (
              <DropdownMenuItem key={notification.id} className="p-0">
                <NotificationItem notification={notification} onRead={() => markAsRead(notification.id)} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
