"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardChart } from "./components/dashboard-chart"
import { RecentEmployeesTable } from "./components/recent-employees-table"
import { ActivityFeed } from "./components/activity-feed"
import { NotificationsDropdown } from "./components/notifications-dropdown"
import { Loader2 } from "lucide-react"

interface DashboardStats {
  totalEmployees: number
  activeEmployees: number
  pendingRegistrations: number
  documentVerifications: number
  employeesByStatus: { status: string; count: number }[]
  recentActivity: { action: string; user: string; time: string; description: string }[]
}

interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
  }[]
}

export default function DashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Fetch dashboard stats from the API
    const fetchStats = async () => {
      setLoading(true)
      try {
        const response = await fetch("/api/admin/dashboard/stats")
        const data = await response.json()

        if (data.success && data.data) {
          setStats(data.data)
          setError(null)
        } else {
          throw new Error(data.error || "Failed to fetch dashboard statistics")
        }
      } catch (err) {
        console.error("Error fetching dashboard stats:", err)
        setError(err instanceof Error ? err.message : "An unknown error occurred")
        // Keep the previous stats if available
        if (!stats) {
          // If no previous stats, set default empty values
          setStats({
            totalEmployees: 0,
            activeEmployees: 0,
            pendingRegistrations: 0,
            documentVerifications: 0,
            employeesByStatus: [],
            recentActivity: [],
          })
        }
      } finally {
        setLoading(false)
      }
    }

    // Fetch chart data
    const fetchChartData = async () => {
      try {
        const response = await fetch("/api/admin/dashboard/chart")
        const data = await response.json()

        if (data.success && data.data) {
          setChartData(data.data)
        } else {
          console.error("Failed to fetch chart data:", data.error)
          // Set default chart data
          setChartData({
            labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            datasets: [
              {
                label: "Registrations",
                data: [0, 0, 0, 0, 0, 0],
              },
            ],
          })
        }
      } catch (err) {
        console.error("Error fetching chart data:", err)
        // Set default chart data
        setChartData({
          labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          datasets: [
            {
              label: "Registrations",
              data: [0, 0, 0, 0, 0, 0],
            },
          ],
        })
      }
    }

    fetchStats()
    fetchChartData()

    // Set up a refresh interval
    const refreshInterval = setInterval(() => {
      fetchStats()
      fetchChartData()
    }, 60000) // Refresh every minute

    return () => clearInterval(refreshInterval)
  }, [])

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  if (error && !stats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="bg-red-50 border border-red-200 rounded-md p-6 max-w-lg">
          <h2 className="text-red-700 text-lg font-medium mb-2">Error Loading Dashboard</h2>
          <p className="text-red-600">{error}</p>
          <p className="mt-4 text-sm text-gray-600">
            Please check your network connection and API endpoints, or contact the system administrator.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <NotificationsDropdown />
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="w-4 h-4 text-green-600"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalEmployees?.toLocaleString() || 0}</div>
                <p className="text-xs text-muted-foreground">Federal Government Employees</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="w-4 h-4 text-yellow-600"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.pendingRegistrations || 0}</div>
                <p className="text-xs text-muted-foreground">Awaiting review and approval</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">Documents to Verify</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="w-4 h-4 text-blue-600"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M16 13H8" />
                  <path d="M16 17H8" />
                  <path d="M10 9H8" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.documentVerifications || 0}</div>
                <p className="text-xs text-muted-foreground">Uploaded documents requiring verification</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="w-4 h-4 text-green-600"
                >
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.activeEmployees || 0}</div>
                <p className="text-xs text-muted-foreground">Currently active employees</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Employee Registration Trend</CardTitle>
                <CardDescription>Monthly employee registration statistics for the current year</CardDescription>
              </CardHeader>
              <CardContent>
                <DashboardChart data={chartData || undefined} />
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest system activities and updates</CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityFeed activities={stats?.recentActivity || []} />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Employee Registrations</CardTitle>
                <CardDescription>Active employees in the system</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentEmployeesTable pending={false} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Pending Approvals</CardTitle>
                <CardDescription>Employees awaiting approval</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentEmployeesTable pending={true} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Analytics Dashboard</CardTitle>
              <CardDescription>Detailed analytics will be displayed here</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] flex items-center justify-center">
              <p className="text-muted-foreground">Analytics module coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Reports Dashboard</CardTitle>
              <CardDescription>Generated reports will be displayed here</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] flex items-center justify-center">
              <p className="text-muted-foreground">Reports module coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
