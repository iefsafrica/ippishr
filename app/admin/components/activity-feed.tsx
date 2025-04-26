"use client"

import { useState, useEffect } from "react"
import { CheckCircle, AlertTriangle, FileText, UserPlus, RefreshCw } from "lucide-react"
import { api } from "@/lib/api"

interface Activity {
  action: string
  user: string
  time: string
  description: string
}

interface ActivityFeedProps {
  activities: Activity[]
}

export function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([])

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await api.get("/admin/dashboard/stats")
        setActivities(response.data.recentActivity)
      } catch (error) {
        console.error("Error fetching activities:", error)
      }
    }

    fetchActivities()
  }, [])

  const getActivityIcon = (action: string) => {
    switch (action) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "rejected":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case "verified":
        return <FileText className="h-5 w-5 text-blue-500" />
      case "added":
        return <UserPlus className="h-5 w-5 text-purple-500" />
      case "updated":
        return <RefreshCw className="h-5 w-5 text-amber-500" />
      default:
        return <FileText className="h-5 w-5 text-gray-500" />
    }
  }

  return (
    <div className="space-y-4">
      {activities.length === 0 ? (
        <div className="text-center py-4 text-muted-foreground">No recent activity found.</div>
      ) : (
        activities.map((activity, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="bg-gray-100 p-2 rounded-full">{getActivityIcon(activity.action)}</div>
            <div className="flex-1">
              <div className="font-medium">{activity.description}</div>
              <div className="flex items-center text-sm text-muted-foreground">
                <span>{activity.user}</span>
                <span className="mx-1">•</span>
                <span>{activity.time}</span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
