"use client"

import { formatDistanceToNow } from "date-fns"
import { UserPlus, FileText, Settings, AlertTriangle, CheckCircle } from "lucide-react"

interface Activity {
  action: string
  user: string
  time: string
  description: string
}

interface ActivityFeedProps {
  activities: Activity[]
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  // If no activities, show a message
  if (!activities || activities.length === 0) {
    return <div className="text-center py-4 text-black font-medium">No recent activities</div>
  }

  const getIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case "registration":
        return <UserPlus className="h-5 w-5 text-blue-600" />
      case "document":
        return <FileText className="h-5 w-5 text-green-600" />
      case "settings":
        return <Settings className="h-5 w-5 text-amber-600" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-red-600" />
      case "approval":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      default:
        return <FileText className="h-5 w-5 text-gray-600" />
    }
  }

  const formatTime = (timeString: string) => {
    try {
      // Try to parse as ISO date
      const date = new Date(timeString)
      return formatDistanceToNow(date, { addSuffix: true })
    } catch (error) {
      // If parsing fails, just return the original string
      return timeString
    }
  }

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-start space-x-3">
          <div className="flex-shrink-0">{getIcon(activity.action)}</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-black">{activity.description}</p>
            <div className="flex items-center mt-1">
              <p className="text-xs font-medium text-black">{activity.user}</p>
              <span className="mx-1 text-xs text-black">•</span>
              <p className="text-xs text-black">{formatTime(activity.time)}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
