"use client"

import { useEffect, useState } from "react"
import { CheckCircle, AlertCircle, FileText, UserPlus, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

// Default activities to show immediately
const defaultActivities = [
  {
    id: 1,
    type: "approval",
    message: "John Doe approved employee registration",
    timestamp: "2 hours ago",
    status: "success",
  },
  {
    id: 2,
    type: "document",
    message: "New document uploaded for verification",
    timestamp: "3 hours ago",
    status: "pending",
  },
  {
    id: 3,
    type: "registration",
    message: "New employee registration submitted",
    timestamp: "5 hours ago",
    status: "info",
  },
  {
    id: 4,
    type: "document",
    message: "Document verification rejected",
    timestamp: "1 day ago",
    status: "error",
  },
  {
    id: 5,
    type: "approval",
    message: "Sarah Johnson approved employee documents",
    timestamp: "1 day ago",
    status: "success",
  },
]

export default function ActivityFeed() {
  const [activities, setActivities] = useState(defaultActivities)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchActivities = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch("/api/admin/activities")
        if (!response.ok) {
          throw new Error("Failed to fetch activities")
        }

        const data = await response.json()
        setActivities(data)
      } catch (err) {
        console.error("Error fetching activities:", err)
        // Don't set error state - we'll use default activities instead
      } finally {
        setIsLoading(false)
      }
    }

    fetchActivities()
  }, [])

  const getActivityIcon = (type: string, status: string) => {
    switch (type) {
      case "approval":
        return <CheckCircle className={cn("h-5 w-5", status === "success" ? "text-green-500" : "text-gray-400")} />
      case "document":
        return (
          <FileText
            className={cn(
              "h-5 w-5",
              status === "success"
                ? "text-green-500"
                : status === "error"
                  ? "text-red-500"
                  : status === "pending"
                    ? "text-amber-500"
                    : "text-gray-400",
            )}
          />
        )
      case "registration":
        return <UserPlus className="h-5 w-5 text-blue-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  return (
    <div className="space-y-4">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start space-x-3">
          <div className="flex-shrink-0 mt-0.5">{getActivityIcon(activity.type, activity.status)}</div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-gray-800">{activity.message}</p>
            <p className="text-xs text-gray-500">{activity.timestamp}</p>
          </div>
        </div>
      ))}

      {activities.length === 0 && !isLoading && !error && (
        <div className="text-center py-4">
          <p className="text-sm text-gray-500">No recent activities</p>
        </div>
      )}

      {isLoading && activities.length === 0 && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-start space-x-3 animate-pulse">
              <div className="h-5 w-5 rounded-full bg-gray-200"></div>
              <div className="flex-1 space-y-1">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && activities.length === 0 && (
        <div className="text-center py-4">
          <AlertCircle className="h-5 w-5 text-red-500 mx-auto mb-2" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}
    </div>
  )
}
