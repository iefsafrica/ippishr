import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Update Attendances | IPPIS Admin",
  description: "Make corrections to attendance records",
}

export default function UpdateAttendancesPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Update Attendances</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Bulk Update Attendance</CardTitle>
          <CardDescription>Make corrections to attendance records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-slate-50 rounded-md">
            <p className="text-sm text-muted-foreground">Attendance update form will be displayed here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
