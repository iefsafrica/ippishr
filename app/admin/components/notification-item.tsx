"use client"

import { formatDistanceToNow } from "date-fns"
import { Bell, FileText, UserPlus } from "lucide-react"

type Notification = {
  id: string
  title: string
  message: string
  type: string
  read: boolean
  createdAt: string
}

interface NotificationItemProps {
  notification: Notification
  onRead: () => void
}

export function NotificationItem({ notification, onRead }: NotificationItemProps) {
  const getIcon = () => {
    switch (notification.type) {
      case "registration":
        return <UserPlus className="h-5 w-5 text-blue-600" />
      case "document":
        return <FileText className="h-5 w-5 text-green-600" />
      default:
        return <Bell className="h-5 w-5 text-amber-600" />
    }
  }

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true })
    } catch (error) {
      return "recently"
    }
  }

  return (
    <div
      className={`w-full p-3 hover:bg-gray-100 cursor-pointer ${notification.read ? "opacity-70" : "bg-blue-50"}`}
      onClick={onRead}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0 mr-3">{getIcon()}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-black">{notification.title}</p>
          <p className="text-sm text-black mt-1">{notification.message}</p>
          <p className="text-xs text-black mt-1">{formatTime(notification.createdAt)}</p>
        </div>
        {!notification.read && <div className="w-2 h-2 bg-blue-600 rounded-full mt-1"></div>}
      </div>
    </div>
  )
}
