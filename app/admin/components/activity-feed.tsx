"use client"

import { CheckCircle, AlertTriangle, FileText, UserPlus, Clock, RefreshCw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { toast } from "@/components/ui/use-toast"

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
  const [loading, setLoading] = useState(false)
  const [localActivities, setLocalActivities] = useState<Activity[]>(activities)

  const refreshActivities = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/activities?limit=10")
      if (!response.ok) {
        throw new Error(`Failed to fetch activities: ${response.status}`)
      }

      const data = await response.json()
      if (!data.success) {
        throw new Error(data.error || "Failed to fetch activities")
      }

      setLocalActivities(data.data || [])
      toast({
        title: "Activities Refreshed",
        description: "The activity feed has been updated.",
        duration: 3000,
      })
    } catch (error) {
      console.error("Error refreshing activities:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to refresh activities. Please try again.",
        duration: 5000,
      })
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (action: string) => {
    switch (action?.toLowerCase()) {
      case "approved":
      case "verify":
      case "verified":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "rejected":
      case "reject":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "document":
      case "uploaded":
        return <FileText className="h-4 w-4 text-blue-500" />
      case "registered":
      case "registration":
        return <UserPlus className="h-4 w-4 text-purple-500" />
      case "pending":
        return <Clock className="h-4 w-4 text-amber-500" />
      default:
        return <FileText className="h-4 w-4 text-gray-500" />
    }
  }

  if (!localActivities || localActivities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-muted-foreground mb-4">No recent activities found.</p>
        <Button variant="outline" size="sm" onClick={refreshActivities} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Refresh
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={refreshActivities} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Refresh
        </Button>
      </div>

      <div className="space-y-4">
        {localActivities.map((activity, index) => (
          <div key={index} className="flex items-start space-x-3">
            <div className="mt-0.5">{getActivityIcon(activity.action)}</div>
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">{activity.description}</p>
              <div className="flex items-center pt-1 text-xs text-muted-foreground">
                <span>{activity.user}</span>
                <span className="mx-1">•</span>
                <span>{activity.time}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
