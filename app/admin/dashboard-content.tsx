"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardChart } from "./components/dashboard-chart"
import { ActivityFeed } from "./components/activity-feed"
import { RecentEmployeesTable } from "./components/recent-employees-table"
import { Loader2, AlertCircle, Users, Clock, FileCheck, FileX, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface DashboardStats {
  totalEmployees: number
  activeEmployees: number
  pendingRegistrations: number
  pendingDocuments: number
  verifiedDocuments: number
  rejectedDocuments: number
}

interface Activity {
  action: string
  user: string
  time: string
  description: string
}

interface Employee {
  id: string
  name: string
  email: string
  department: string
  status: string
  date: string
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
  const [activities, setActivities] = useState<Activity[]>([])
  const [recentEmployees, setRecentEmployees] = useState<Employee[]>([])
  const [pendingEmployees, setPendingEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  const fetchDashboardData = async () => {
    try {
      setRefreshing(true)

      // Fetch dashboard stats with error handling
      try {
        const statsResponse = await fetch("/api/admin/dashboard/stats")

        // Check if the response is ok (status in the range 200-299)
        if (!statsResponse.ok) {
          console.warn(`Stats API returned ${statsResponse.status}`)

          // Don't throw an error, just log it and continue
          // This allows the dashboard to still load with other data
          toast({
            variant: "destructive",
            title: "Stats Error",
            description: `Failed to load dashboard statistics. Status: ${statsResponse.status}`,
            duration: 5000,
          })

          // Use default stats
          setStats({
            totalEmployees: 0,
            activeEmployees: 0,
            pendingRegistrations: 0,
            pendingDocuments: 0,
            verifiedDocuments: 0,
            rejectedDocuments: 0,
          })
        } else {
          // Process successful response
          try {
            const statsData = await statsResponse.json()
            if (statsData.success) {
              setStats(statsData.data)
              // Store debug info if available
              if (statsData.debug) {
                setDebugInfo(statsData.debug)
              }
            } else {
              console.warn("Stats API returned unsuccessful response")
              // Use default stats
              setStats({
                totalEmployees: 0,
                activeEmployees: 0,
                pendingRegistrations: 0,
                pendingDocuments: 0,
                verifiedDocuments: 0,
                rejectedDocuments: 0,
              })
            }
          } catch (parseError) {
            console.error("Error parsing stats response:", parseError)
            toast({
              variant: "destructive",
              title: "Stats Error",
              description: "Failed to parse dashboard statistics response.",
              duration: 5000,
            })
            // Use default stats
            setStats({
              totalEmployees: 0,
              activeEmployees: 0,
              pendingRegistrations: 0,
              pendingDocuments: 0,
              verifiedDocuments: 0,
              rejectedDocuments: 0,
            })
          }
        }
      } catch (statsError) {
        console.error("Error fetching stats:", statsError)
        toast({
          variant: "destructive",
          title: "Stats Error",
          description: "Failed to load dashboard statistics.",
          duration: 5000,
        })
        // Use default stats
        setStats({
          totalEmployees: 0,
          activeEmployees: 0,
          pendingRegistrations: 0,
          pendingDocuments: 0,
          verifiedDocuments: 0,
          rejectedDocuments: 0,
        })
      }

      // Fetch chart data with error handling
      try {
        const chartResponse = await fetch("/api/admin/dashboard/chart")
        if (!chartResponse.ok) {
          console.warn(`Chart API returned ${chartResponse.status}`)
        }
        const chartData = await chartResponse.json()
        if (chartData.success) {
          setChartData(chartData.data)
        }
      } catch (chartError) {
        console.error("Error fetching chart data:", chartError)
        // Don't set error state, continue with other data
      }

      // Fetch activities with error handling
      try {
        const activitiesResponse = await fetch("/api/admin/activities?limit=10")
        if (!activitiesResponse.ok) {
          console.warn(`Activities API returned ${activitiesResponse.status}`)
        }
        const activitiesData = await activitiesResponse.json()
        if (activitiesData.success) {
          setActivities(activitiesData.data || [])
        }
      } catch (activitiesError) {
        console.error("Error fetching activities:", activitiesError)
        // Don't set error state, continue with other data
      }

      // Fetch recent employees with error handling
      try {
        const recentResponse = await fetch("/api/admin/dashboard/recent?type=recent&limit=10")
        if (!recentResponse.ok) {
          console.warn(`Recent employees API returned ${recentResponse.status}`)
        }
        const recentData = await recentResponse.json()
        if (recentData.success) {
          setRecentEmployees(recentData.data || [])
        }
      } catch (recentError) {
        console.error("Error fetching recent employees:", recentError)
        // Don't set error state, continue with other data
      }

      // Fetch pending employees with error handling
      try {
        const pendingResponse = await fetch("/api/admin/dashboard/recent?type=pending&limit=10")
        if (!pendingResponse.ok) {
          console.warn(`Pending employees API returned ${pendingResponse.status}`)
        }
        const pendingData = await pendingResponse.json()
        if (pendingData.success) {
          setPendingEmployees(pendingData.data || [])
        }
      } catch (pendingError) {
        console.error("Error fetching pending employees:", pendingError)
        // Don't set error state, continue with other data
      }

      // Clear any previous errors since we've loaded at least some data
      setError(null)

      if (refreshing) {
        toast({
          title: "Dashboard Updated",
          description: "The dashboard data has been refreshed.",
          duration: 3000,
        })
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err)
      setError(err instanceof Error ? err.message : "An unknown error occurred")

      if (refreshing) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load some dashboard data. Partial data may be displayed.",
          duration: 5000,
        })
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()

    // Set up auto-refresh every 5 minutes
    const intervalId = setInterval(
      () => {
        fetchDashboardData()
      },
      5 * 60 * 1000,
    )

    return () => clearInterval(intervalId)
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchDashboardData()
  }

  // Function to check database tables
  const checkDatabaseTables = async () => {
    try {
      setRefreshing(true)
      toast({
        title: "Checking Tables",
        description: "Fetching database table information...",
        duration: 3000,
      })

      const response = await fetch("/api/admin/diagnostics/tables")
      const data = await response.json()

      if (data.success) {
        toast({
          title: "Database Tables",
          description: `Found ${data.tables.length} tables: ${data.tables.join(", ")}`,
          duration: 8000,
        })

        // Store debug info
        setDebugInfo({
          tables: data.tables,
          details: data.details,
        })
      } else {
        throw new Error(data.error || "Failed to check database tables")
      }
    } catch (error) {
      console.error("Error checking database tables:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to check database tables",
        duration: 5000,
      })
    } finally {
      setRefreshing(false)
    }
  }

  if (loading && !stats && !chartData && !activities.length && !recentEmployees.length) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  // Default stats if not available
  const defaultStats = {
    totalEmployees: 0,
    activeEmployees: 0,
    pendingRegistrations: 0,
    pendingDocuments: 0,
    verifiedDocuments: 0,
    rejectedDocuments: 0,
  }

  // Default chart data if not available
  const defaultChartData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Registrations",
        data: [0, 0, 0, 0, 0, 0],
      },
    ],
  }

  // Use stats if available, otherwise use defaults
  const displayStats = stats || defaultStats
  const displayChartData = chartData || defaultChartData

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
            {refreshing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </>
            )}
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Some dashboard data could not be loaded. Showing available data.</AlertDescription>
        </Alert>
      )}

      {!error && displayStats.totalEmployees === 0 && displayStats.pendingRegistrations === 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No Data Found</AlertTitle>
          <AlertDescription>
            No employee or document data was found in the database. You may need to set up the database tables or add
            some data.
          </AlertDescription>
        </Alert>
      )}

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
            <div className="text-2xl font-bold">{displayStats.pendingRegistrations.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Awaiting review and approval</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents Verified</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.verifiedDocuments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Successfully verified documents</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents Pending</CardTitle>
            <FileX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.pendingDocuments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Documents requiring verification</p>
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
            <DashboardChart data={displayChartData} />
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
              <RecentEmployeesTable data={pendingEmployees} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
