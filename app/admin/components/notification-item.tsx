"use client"

import type React from "react"

import { useState } from "react"
import { format } from "date-fns"
import { Check, Info, AlertTriangle, CheckCircle, XCircle, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { Notification } from "../services/notification-service"

interface NotificationItemProps {
  notification: Notification
  onMarkAsRead: (id: number) => void
  onDelete: (id: number) => void
}

export function NotificationItem({ notification, onMarkAsRead, onDelete }: NotificationItemProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleMarkAsRead = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!notification.isRead) {
      onMarkAsRead(notification.id)
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsDeleting(true)
    onDelete(notification.id)
  }

  const getIcon = () => {
    switch (notification.type) {
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Info className="h-4 w-4 text-blue-500" />
    }
  }

  return (
    <DropdownMenuItem
      className={cn(
        "flex cursor-default items-start gap-2 p-3 focus:bg-accent",
        notification.isRead ? "opacity-70" : "font-medium",
        isDeleting && "pointer-events-none opacity-50",
      )}
      onClick={handleMarkAsRead}
    >
      <div className="mt-0.5 flex-shrink-0">{getIcon()}</div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <p className="text-sm">{notification.title}</p>
          {!notification.isRead && (
            <button
              onClick={handleMarkAsRead}
              className="ml-2 rounded-full bg-blue-100 p-1 text-blue-600 hover:bg-blue-200"
            >
              <Check className="h-3 w-3" />
              <span className="sr-only">Mark as read</span>
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{notification.message}</p>
        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-muted-foreground">{format(new Date(notification.createdAt), "MMM d, h:mm a")}</p>
          <button onClick={handleDelete} className="text-muted-foreground hover:text-destructive" disabled={isDeleting}>
            <Trash2 className="h-3.5 w-3.5" />
            <span className="sr-only">Delete</span>
          </button>
        </div>
      </div>
    </DropdownMenuItem>
  )
}
