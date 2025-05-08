import { Suspense } from "react"
import Loading from "./loading"

export const metadata = {
  title: "HR Reports | IPPIS Admin",
  description: "Generate and view HR reports for employee data analysis",
}

export default function HRReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">HR Reports</h1>
      </div>
      <Suspense fallback={<Loading />}>
        <HRReportsContent />
      </Suspense>
    </div>
  )
}

function HRReportsContent() {
  return (
    <div className="grid gap-6">
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Employee Demographics</h2>
          <p className="text-muted-foreground mb-6">
            View and analyze employee distribution by various demographics including age, gender, department, and more.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-md border p-4">
              <h3 className="font-medium mb-2">Gender Distribution</h3>
              <div className="h-[200px] bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Chart visualization will appear here</p>
              </div>
            </div>
            <div className="rounded-md border p-4">
              <h3 className="font-medium mb-2">Age Distribution</h3>
              <div className="h-[200px] bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Chart visualization will appear here</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Attendance & Leave</h2>
          <p className="text-muted-foreground mb-6">
            Monitor attendance patterns and leave usage across departments and time periods.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-md border p-4">
              <h3 className="font-medium mb-2">Monthly Attendance Rate</h3>
              <div className="h-[200px] bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Chart visualization will appear here</p>
              </div>
            </div>
            <div className="rounded-md border p-4">
              <h3 className="font-medium mb-2">Leave Usage by Type</h3>
              <div className="h-[200px] bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Chart visualization will appear here</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Performance & Training</h2>
          <p className="text-muted-foreground mb-6">
            Analyze employee performance metrics and training completion rates.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-md border p-4">
              <h3 className="font-medium mb-2">Performance Ratings</h3>
              <div className="h-[200px] bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Chart visualization will appear here</p>
              </div>
            </div>
            <div className="rounded-md border p-4">
              <h3 className="font-medium mb-2">Training Completion</h3>
              <div className="h-[200px] bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Chart visualization will appear here</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Custom Report Builder</h2>
          <p className="text-muted-foreground mb-6">
            Create custom reports by selecting specific data points, filters, and visualization types.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="col-span-1">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Report Type</label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2">
                    <option>Employee Demographics</option>
                    <option>Attendance</option>
                    <option>Leave</option>
                    <option>Performance</option>
                    <option>Training</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Department</label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2">
                    <option>All Departments</option>
                    <option>Finance</option>
                    <option>Human Resources</option>
                    <option>IT</option>
                    <option>Operations</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date Range</label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2">
                    <option>Last 30 days</option>
                    <option>Last 90 days</option>
                    <option>Last 6 months</option>
                    <option>Last year</option>
                    <option>Custom range</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Chart Type</label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2">
                    <option>Bar Chart</option>
                    <option>Line Chart</option>
                    <option>Pie Chart</option>
                    <option>Table</option>
                  </select>
                </div>
                <button className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700">
                  Generate Report
                </button>
              </div>
            </div>
            <div className="col-span-2">
              <div className="h-[300px] bg-muted rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Custom report preview will appear here</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
