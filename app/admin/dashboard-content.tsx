"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ActivityFeed } from "./components/activity-feed"
import { DashboardChart } from "./components/dashboard-chart"
import { RecentEmployeesTable } from "./components/recent-employees-table"
import { Loader2, AlertCircle, Users, Clock, FileCheck, FileX } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardContent() {
  const [stats, setStats] = useState<any>(null)
  const [activities, setActivities] = useState<any[]>([])
  const [recentEmployees, setRecentEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchDashboardData = async () => {
    try {
      setRefreshing(true)

      // Fetch dashboard stats
      const statsResponse = await fetch("/api/admin/dashboard/stats")
      if (!statsResponse.ok) {
        throw new Error(`Failed to fetch dashboard stats: ${statsResponse.status}`)
      }
      const statsData = await statsResponse.json()

      // Fetch activities
      const activitiesResponse = await fetch("/api/admin/activities?limit=10")
      if (!activitiesResponse.ok) {
        throw new Error(`Failed to fetch activities: ${activitiesResponse.status}`)
      }
      const activitiesData = await activitiesResponse.json()

      // Fetch recent employees
      const recentResponse = await fetch("/api/admin/dashboard/recent")
      if (!recentResponse.ok) {
        throw new Error(`Failed to fetch recent employees: ${recentResponse.status}`)
      }
      const recentData = await recentResponse.json()

      setStats(statsData.data)
      setActivities(activitiesData.data || [])
      setRecentEmployees(recentData.data || [])
      setError(null)
    } catch (err) {
      console.error("Error fetching dashboard data:", err)
      setError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()

    // Set up auto-refresh every minute
    const intervalId = setInterval(() => {
      fetchDashboardData()
    }, 60000)

    return () => clearInterval(intervalId)
  }, [])

  const handleRefresh = () => {
    fetchDashboardData()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="bg-red-50 border border-red-200 rounded-md p-6 max-w-lg">
          <div className="flex items-center space-x-2 mb-4">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <h2 className="text-red-700 text-lg font-medium">Admin Dashboard Error</h2>
          </div>
          <p className="text-red-600 mb-4">
            We apologize for the inconvenience. An error occurred while loading the admin dashboard.
          </p>
          <p className="text-sm text-red-700 mb-4">
            <strong>Error details:</strong> {error}
          </p>
          <p className="text-sm text-gray-600 mb-6">
            Please check your network connection and API endpoints, or contact the system administrator.
          </p>
          <Button onClick={handleRefresh} variant="outline" className="w-full">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  // Default stats if not available
  const defaultStats = {
    totalEmployees: 0,
    pendingApprovals: 0,
    documentsVerified: 0,
    documentsRejected: 0,
  }

  // Use stats if available, otherwise use defaults
  const displayStats = stats || defaultStats

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing} className="hidden sm:flex">
          {refreshing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Refreshing...
            </>
          ) : (
            "Refresh"
          )}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.totalEmployees.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Registered employees in the system</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.pendingApprovals.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Awaiting review and approval</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents Verified</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.documentsVerified.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Successfully verified documents</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents Rejected</CardTitle>
            <FileX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.documentsRejected.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Documents requiring attention</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Registration Overview</CardTitle>
            <CardDescription>Monthly employee registration statistics</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <DashboardChart />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityFeed activities={activities} />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="recent" className="space-y-4">
        <TabsList>
          <TabsTrigger value="recent">Recent Employees</TabsTrigger>
          <TabsTrigger value="pending">Pending Approval</TabsTrigger>
        </TabsList>
        <TabsContent value="recent" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recently Registered Employees</CardTitle>
              <CardDescription>Employees who have recently registered in the system</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <RecentEmployeesTable data={recentEmployees} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Employees Pending Approval</CardTitle>
              <CardDescription>Employees waiting for their registration to be approved</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <RecentEmployeesTable data={recentEmployees.filter((emp) => emp.status === "pending")} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
