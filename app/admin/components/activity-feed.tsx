"use client"

import { useEffect, useState } from "react"
import { CheckCircle, AlertTriangle, FileCheck, UserPlus, RefreshCw, Loader2 } from "lucide-react"

interface Activity {
  action: string
  user: string
  time: string
  description: string
}

interface ActivityFeedProps {
  activities?: Activity[]
}

export function ActivityFeed({ activities: propActivities }: ActivityFeedProps) {
  const [activities, setActivities] = useState<Activity[]>(propActivities || [])
  const [loading, setLoading] = useState(!propActivities)

  useEffect(() => {
    if (propActivities) {
      setActivities(propActivities)
      return
    }

    // Only fetch if activities weren't provided as props
    const fetchActivities = async () => {
      setLoading(true)
      try {
        const response = await fetch("/api/admin/activities")
        if (response.ok) {
          const data = await response.json()
          if (data.success && data.data) {
            setActivities(data.data)
          }
        }
      } catch (error) {
        console.error("Failed to fetch activities:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [propActivities])

  const getActivityIcon = (action: string) => {
    switch (action) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "rejected":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "verified":
        return <FileCheck className="h-4 w-4 text-blue-500" />
      case "added":
        return <UserPlus className="h-4 w-4 text-purple-500" />
      case "updated":
        return <RefreshCw className="h-4 w-4 text-amber-500" />
      default:
        return <CheckCircle className="h-4 w-4 text-gray-500" />
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[200px]">
        <Loader2 className="h-6 w-6 text-gray-500 animate-spin mr-2" />
        <span>Loading activities...</span>
      </div>
    )
  }

  if (activities.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No recent activities found.</div>
  }

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-start space-x-3">
          <div className="mt-0.5">{getActivityIcon(activity.action)}</div>
          <div>
            <p className="text-sm font-medium">{activity.description}</p>
            <div className="flex items-center text-xs text-muted-foreground">
              <span>{activity.user}</span>
              <span className="mx-1">•</span>
              <span>{activity.time}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
