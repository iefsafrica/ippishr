import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Date Wise Attendances | IPPIS Admin",
  description: "View attendance records by specific dates",
}

export default function DateWiseAttendancesPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Date Wise Attendances</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Date Filtered Attendance</CardTitle>
          <CardDescription>View attendance records by specific dates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-slate-50 rounded-md">
            <p className="text-sm text-muted-foreground">Date wise attendance records will be displayed here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
