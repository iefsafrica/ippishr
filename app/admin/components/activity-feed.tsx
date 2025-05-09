"use client"

import { useState } from "react"
import { CheckCircle, AlertTriangle, FileCheck, Settings, Database, RefreshCw } from "lucide-react"

interface Activity {
  action: string
  user: string
  time: string
  description: string
}

interface ActivityFeedProps {
  activities: Activity[]
}

export function ActivityFeed({ activities = [] }: ActivityFeedProps) {
  const [isLoading, setIsLoading] = useState(false)

  // If no activities, show a message
  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-black font-medium">No recent activities</p>
      </div>
    )
  }

  const getActivityIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "rejected":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case "verified":
        return <FileCheck className="h-5 w-5 text-blue-500" />
      case "updated":
        return <Settings className="h-5 w-5 text-amber-500" />
      case "created":
        return <Database className="h-5 w-5 text-purple-500" />
      default:
        return <RefreshCw className="h-5 w-5 text-gray-500" />
    }
  }

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-start space-x-3">
          <div className="mt-1">{getActivityIcon(activity.action)}</div>
          <div className="flex-1">
            <p className="text-sm font-medium text-black">{activity.description}</p>
            <div className="flex items-center text-xs text-black mt-1">
              <span className="font-medium">{activity.user}</span>
              <span className="mx-1">•</span>
              <span>{activity.time}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
