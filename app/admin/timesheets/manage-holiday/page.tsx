import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Manage Holiday | IPPIS Admin",
  description: "Manage company holidays and special days",
}

export default function ManageHolidayPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Manage Holiday</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Holiday Management</CardTitle>
          <CardDescription>Set up company holidays and special days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-slate-50 rounded-md">
            <p className="text-sm text-muted-foreground">Holiday management interface will be displayed here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
