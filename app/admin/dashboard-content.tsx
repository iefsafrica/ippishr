"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardChart } from "./components/dashboard-chart"
import { RecentEmployeesTable } from "./components/recent-employees-table"
import { ActivityFeed } from "./components/activity-feed"
import { FallbackChart } from "./components/fallback-chart"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Users,
  UserCheck,
  FileCheck,
  AlertTriangle,
  Clock,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  CheckCircle2,
  Clock8,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardContent() {
  const [loading, setLoading] = useState(true)
  const [chartData, setChartData] = useState(null)
  // Initialize with default values to prevent undefined errors
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    pendingEmployees: 0,
    documentsVerified: 0,
    pendingDocuments: 0,
    rejectedDocuments: 0,
  })
  const [recentEmployees, setRecentEmployees] = useState([])
  const [activities, setActivities] = useState([])
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)

        // Fetch chart data
        const chartResponse = await fetch("/api/admin/dashboard/chart")
        const chartData = await chartResponse.json()

        // Fetch stats
        const statsResponse = await fetch("/api/admin/dashboard/stats")
        const statsData = await statsResponse.json()

        // Fetch recent employees
        const recentResponse = await fetch("/api/admin/dashboard/recent")
        const recentData = await recentResponse.json()

        // Fetch activities
        const activitiesResponse = await fetch("/api/admin/activities")
        const activitiesData = await activitiesResponse.json()

        // Set the data
        if (chartData.success) setChartData(chartData.data)
        if (statsData.success) {
          // Ensure all stats have default values if they're missing
          setStats({
            totalEmployees: statsData.data?.totalEmployees || 0,
            activeEmployees: statsData.data?.activeEmployees || 0,
            pendingEmployees: statsData.data?.pendingEmployees || 0,
            documentsVerified: statsData.data?.documentsVerified || 0,
            pendingDocuments: statsData.data?.pendingDocuments || 0,
            rejectedDocuments: statsData.data?.rejectedDocuments || 0,
          })
        }
        if (recentData.success) setRecentEmployees(recentData.data || [])
        if (activitiesData.success) setActivities(activitiesData.data || [])
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
        // Use mock data as fallback
        setMockData()
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    }

    const setMockData = () => {
      // Mock chart data
      setChartData({
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [
          {
            label: "New Employees",
            data: [12, 19, 15, 22, 18, 25],
          },
          {
            label: "Documents Processed",
            data: [8, 15, 12, 18, 22, 30],
          },
        ],
      })

      // Mock stats
      setStats({
        totalEmployees: 1245,
        activeEmployees: 1180,
        pendingEmployees: 65,
        documentsVerified: 3250,
        pendingDocuments: 120,
        rejectedDocuments: 45,
      })

      // Mock recent employees
      setRecentEmployees([
        {
          id: "1",
          name: "John Doe",
          email: "john.doe@example.com",
          department: "Finance",
          status: "active",
          date: "2023-06-15",
        },
        {
          id: "2",
          name: "Jane Smith",
          email: "jane.smith@example.com",
          department: "HR",
          status: "active",
          date: "2023-06-14",
        },
        {
          id: "3",
          name: "Michael Johnson",
          email: "michael.johnson@example.com",
          department: "IT",
          status: "pending",
          date: "2023-06-13",
        },
        {
          id: "4",
          name: "Sarah Williams",
          email: "sarah.williams@example.com",
          department: "Marketing",
          status: "active",
          date: "2023-06-12",
        },
        {
          id: "5",
          name: "Robert Brown",
          email: "robert.brown@example.com",
          department: "Operations",
          status: "inactive",
          date: "2023-06-11",
        },
      ])

      // Mock activities
      setActivities([
        {
          action: "approved",
          user: "Admin",
          time: "2 hours ago",
          description: "Approved employee registration for John Doe",
        },
        {
          action: "verified",
          user: "Admin",
          time: "3 hours ago",
          description: "Verified documents for Jane Smith",
        },
        {
          action: "rejected",
          user: "Admin",
          time: "5 hours ago",
          description: "Rejected incomplete documents from Michael Johnson",
        },
        {
          action: "updated",
          user: "System",
          time: "1 day ago",
          description: "Updated system settings for document verification",
        },
        {
          action: "created",
          user: "Admin",
          time: "2 days ago",
          description: "Created new department: Research & Development",
        },
      ])
    }

    fetchDashboardData()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    // Reload the data
    window.location.reload()
  }

  // Safe calculation function to prevent division by zero or undefined errors
  const calculatePercentage = (value, total) => {
    if (!total || total === 0) return 0
    return Math.round((value / total) * 100)
  }

  // Get total documents for percentage calculations
  const totalDocuments = (stats.documentsVerified || 0) + (stats.pendingDocuments || 0) + (stats.rejectedDocuments || 0)

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, loading, color = "primary" }) => {
    const colorClasses = {
      primary: "bg-[#008751]/10 text-[#008751]",
      green: "bg-[#008751]/10 text-[#008751]",
      amber: "bg-amber-100 text-amber-700",
      red: "bg-red-100 text-red-700",
      blue: "bg-[#008751]/10 text-[#008751]",
      purple: "bg-[#008751]/10 text-[#008751]",
    }

    const trendIcon =
      trend === "up" ? (
        <ArrowUpRight className="h-4 w-4 text-[#008751]" />
      ) : (
        <ArrowDownRight className="h-4 w-4 text-red-600" />
      )

    return (
      <Card className="overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-xs sm:text-sm font-medium text-gray-500">{title}</CardTitle>
          <div className={`rounded-full p-1.5 sm:p-2 ${colorClasses[color]}`}>
            <Icon className="h-3 w-3 sm:h-4 sm:w-4" />
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 pt-1 sm:pt-2">
          {loading ? (
            <Skeleton className="h-6 sm:h-7 w-16 sm:w-20" />
          ) : (
            <div className="text-xl sm:text-2xl font-bold text-gray-900">
              {/* Ensure value is a number before calling toLocaleString */}
              {typeof value === "number" ? value.toLocaleString() : "0"}
            </div>
          )}
          {trendValue && !loading && (
            <div className="flex items-center text-xs mt-1">
              <div className="flex items-center">
                {trendIcon}
                <span className={trend === "up" ? "text-[#008751]" : "text-red-600"}>{trendValue}%</span>
              </div>
              <span className="text-gray-500 ml-1">from last month</span>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-gray-900">Dashboard</h2>
          <p className="text-sm text-gray-500 mt-1">Welcome to your IPPIS admin dashboard</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1 border-gray-200 text-gray-700 hover:bg-[#008751]/5 hover:text-[#008751] hover:border-[#008751]"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees}
          icon={Users}
          trend="up"
          trendValue={2.5}
          loading={loading}
          color="primary"
        />
        <StatCard
          title="Active Employees"
          value={stats.activeEmployees}
          icon={UserCheck}
          trend="up"
          trendValue={1.8}
          loading={loading}
          color="green"
        />
        <StatCard
          title="Pending Employees"
          value={stats.pendingEmployees}
          icon={Clock}
          trend="down"
          trendValue={0.5}
          loading={loading}
          color="amber"
        />
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-4">
        <StatCard
          title="Documents Verified"
          value={stats.documentsVerified}
          icon={FileCheck}
          loading={loading}
          color="blue"
        />
        <StatCard
          title="Pending Documents"
          value={stats.pendingDocuments}
          icon={Layers}
          loading={loading}
          color="purple"
        />
        <StatCard
          title="Rejected Documents"
          value={stats.rejectedDocuments}
          icon={AlertTriangle}
          loading={loading}
          color="red"
        />
        <Card className="overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="p-3 sm:p-4 pb-0 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-500">Document Status</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4">
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-3 sm:h-4 w-full" />
                <Skeleton className="h-3 sm:h-4 w-full" />
                <Skeleton className="h-3 sm:h-4 w-full" />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center">
                    <CheckCircle2 className="h-3 w-3 text-[#008751] mr-1" />
                    <span className="text-gray-700">Verified</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {calculatePercentage(stats.documentsVerified, totalDocuments)}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div
                    className="bg-[#008751] h-1.5 rounded-full"
                    style={{
                      width: `${calculatePercentage(stats.documentsVerified, totalDocuments)}%`,
                    }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-xs mt-2">
                  <div className="flex items-center">
                    <Clock8 className="h-3 w-3 text-amber-600 mr-1" />
                    <span className="text-gray-700">Pending</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {calculatePercentage(stats.pendingDocuments, totalDocuments)}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div
                    className="bg-amber-500 h-1.5 rounded-full"
                    style={{
                      width: `${calculatePercentage(stats.pendingDocuments, totalDocuments)}%`,
                    }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-xs mt-2">
                  <div className="flex items-center">
                    <XCircle className="h-3 w-3 text-red-600 mr-1" />
                    <span className="text-gray-700">Rejected</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {calculatePercentage(stats.rejectedDocuments, totalDocuments)}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div
                    className="bg-red-500 h-1.5 rounded-full"
                    style={{
                      width: `${calculatePercentage(stats.rejectedDocuments, totalDocuments)}%`,
                    }}
                  ></div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="col-span-7 md:col-span-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardTitle className="text-lg sm:text-xl font-bold text-gray-900">Employee Registration Trends</CardTitle>
            <CardDescription className="text-xs sm:text-sm text-gray-500">
              Monthly employee registration and document processing trends
            </CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-1 sm:pt-2">
            {loading ? <FallbackChart /> : <DashboardChart data={chartData} />}
          </CardContent>
        </Card>
        <Card className="col-span-7 md:col-span-2 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardTitle className="text-lg sm:text-xl font-bold text-gray-900">Recent Activity</CardTitle>
            <CardDescription className="text-xs sm:text-sm text-gray-500">Latest system activities</CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-1 sm:pt-2">
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-start space-x-3">
                    <Skeleton className="h-6 w-6 sm:h-8 sm:w-8 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-3 sm:h-4 w-full" />
                      <Skeleton className="h-2 sm:h-3 w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ActivityFeed activities={activities} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-lg sm:text-xl font-bold text-gray-900">Recent Employees</CardTitle>
              <CardDescription className="text-xs sm:text-sm text-gray-500">
                Recently registered and updated employees
              </CardDescription>
            </div>
            <Tabs defaultValue="recent" className="w-full sm:w-auto">
              <TabsList className="bg-gray-100 p-0.5 grid grid-cols-3 h-auto">
                <TabsTrigger
                  value="recent"
                  className="text-xs py-1 px-2 data-[state=active]:bg-white data-[state=active]:text-[#008751] data-[state=active]:shadow-sm"
                >
                  Recent
                </TabsTrigger>
                <TabsTrigger
                  value="pending"
                  className="text-xs py-1 px-2 data-[state=active]:bg-white data-[state=active]:text-[#008751] data-[state=active]:shadow-sm"
                >
                  Pending
                </TabsTrigger>
                <TabsTrigger
                  value="active"
                  className="text-xs py-1 px-2 data-[state=active]:bg-white data-[state=active]:text-[#008751] data-[state=active]:shadow-sm"
                >
                  Active
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 pt-1 sm:pt-2 overflow-x-auto">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 sm:h-10 w-full" />
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-10 sm:h-12 w-full" />
              ))}
            </div>
          ) : (
            <RecentEmployeesTable data={recentEmployees} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
