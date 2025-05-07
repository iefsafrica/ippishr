import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Monthly Attendances | IPPIS Admin",
  description: "View and export monthly attendance reports",
}

export default function MonthlyAttendancesPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Monthly Attendances</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Monthly Attendance Reports</CardTitle>
          <CardDescription>View and export monthly attendance reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-slate-50 rounded-md">
            <p className="text-sm text-muted-foreground">Monthly attendance reports will be displayed here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
