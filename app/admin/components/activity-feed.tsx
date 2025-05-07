import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface Activity {
  action: string
  user: string
  time: string
  description: string
}

interface ActivityFeedProps {
  activities?: Activity[]
}

export function ActivityFeed({ activities = [] }: ActivityFeedProps) {
  // If no activities are provided, show a sample set
  const displayActivities =
    activities.length > 0
      ? activities
      : [
          {
            action: "Employee Registration",
            user: "Adebayo Johnson",
            time: "2 hours ago",
            description: "Completed registration process",
          },
          {
            action: "Document Verification",
            user: "Admin User",
            time: "3 hours ago",
            description: "Verified ID documents for Chioma Okafor",
          },
          {
            action: "System Update",
            user: "System",
            time: "5 hours ago",
            description: "Database backup completed successfully",
          },
          {
            action: "Login Attempt",
            user: "Unknown User",
            time: "6 hours ago",
            description: "Failed login attempt from 192.168.1.1",
          },
          {
            action: "Employee Approval",
            user: "Admin User",
            time: "1 day ago",
            description: "Approved registration for Emeka Nwosu",
          },
        ]

  return (
    <ScrollArea className="h-[300px]">
      <div className="space-y-4">
        {displayActivities.map((activity, index) => (
          <div key={index} className="flex items-start gap-4 rounded-md border p-4">
            <div className="grid gap-1">
              <p className="text-sm font-medium leading-none">{activity.action}</p>
              <p className="text-sm text-muted-foreground">
                <span
                  className={cn(
                    "mr-2 rounded-md px-1 py-0.5 text-xs font-medium",
                    activity.action.includes("Verification") && "bg-blue-100 text-blue-800",
                    activity.action.includes("Registration") && "bg-green-100 text-green-800",
                    activity.action.includes("Login") && "bg-yellow-100 text-yellow-800",
                    activity.action.includes("System") && "bg-purple-100 text-purple-800",
                    activity.action.includes("Approval") && "bg-emerald-100 text-emerald-800",
                  )}
                >
                  {activity.user}
                </span>
                {activity.description}
              </p>
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
