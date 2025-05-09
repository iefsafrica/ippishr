"use client"

import { useState } from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"

// Sample notifications data
const sampleNotifications = [
  {
    id: 1,
    title: "New Employee Registration",
    description: "John Doe has submitted a new registration",
    time: "2 hours ago",
    read: false,
  },
  {
    id: 2,
    title: "Document Verification Required",
    description: "5 new documents need verification",
    time: "3 hours ago",
    read: false,
  },
  {
    id: 3,
    title: "System Update",
    description: "System will undergo maintenance tonight",
    time: "5 hours ago",
    read: true,
  },
  {
    id: 4,
    title: "Payroll Processing Complete",
    description: "May 2023 payroll has been processed",
    time: "1 day ago",
    read: true,
  },
]

export default function NotificationsDropdown() {
  const [notifications, setNotifications] = useState(sampleNotifications)
  const [open, setOpen] = useState(false)

  const unreadCount = notifications.filter((notification) => !notification.read).length

  const markAllAsRead = () => {
    setNotifications(
      notifications.map((notification) => ({
        ...notification,
        read: true,
      })),
    )
  }

  const markAsRead = (id: number) => {
    setNotifications(
      notifications.map((notification) => (notification.id === id ? { ...notification, read: true } : notification)),
    )
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-red-500 text-white"
              variant="destructive"
            >
              {unreadCount}
            </Badge>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead} className="h-auto text-xs">
              Mark all as read
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className="py-4 text-center text-sm text-gray-500">No notifications</div>
        ) : (
          notifications.map((notification) => (
            <DropdownMenuItem
              key={notification.id}
              className="cursor-pointer p-0"
              onSelect={() => markAsRead(notification.id)}
            >
              <div className={`w-full p-3 ${!notification.read ? "bg-gray-50" : ""}`}>
                <div className="flex justify-between items-start">
                  <div className="font-medium text-sm">{notification.title}</div>
                  <div className="text-xs text-gray-500">{notification.time}</div>
                </div>
                <div className="text-xs text-gray-500 mt-1">{notification.description}</div>
              </div>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer justify-center text-sm font-medium text-green-600">
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
