import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Office Shift | IPPIS Admin",
  description: "Manage office shift schedules and assignments",
}

export default function OfficeShiftPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Office Shift</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Shift Management</CardTitle>
          <CardDescription>Configure and assign office shifts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-slate-50 rounded-md">
            <p className="text-sm text-muted-foreground">Office shift management interface will be displayed here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
