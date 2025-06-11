'use client'

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { DashboardChart } from "./components/dashboard-chart"
import { RecentEmployeesTable } from "./components/recent-employees-table"
import { ActivityFeed } from "./components/activity-feed"
import { FallbackChart } from "./components/fallback-chart"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Users,
  UserCheck,
  FileCheck,
  Clock,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardContent() {
  const [loading, setLoading] = useState(true)
  const [chartData, setChartData] = useState(null)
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
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      const [chartRes, statsRes, recentRes, activitiesRes] = await Promise.all([
        fetch("/api/admin/dashboard/chart"),
        fetch("/api/admin/dashboard/stats"),
        fetch("/api/admin/dashboard/recent"),
        fetch("/api/admin/activities"),
      ])

      const chartJson = await chartRes.json()
      const statsJson = await statsRes.json()
      const recentJson = await recentRes.json()
      const activitiesJson = await activitiesRes.json()

      if (chartJson.success) setChartData(chartJson.data)
      if (statsJson.success) {
        const d = statsJson.data
        setStats({
          totalEmployees: d.totalEmployees || 0,
          activeEmployees: d.activeEmployees || 0,
          pendingEmployees: d.pendingEmployees || 0,
          documentsVerified: d.documentsVerified || 0,
          pendingDocuments: d.pendingDocuments || 0,
          rejectedDocuments: d.rejectedDocuments || 0,
        })
      }
      if (recentJson.success) setRecentEmployees(recentJson.data || [])
      if (activitiesJson.success) setActivities(activitiesJson.data || [])
    } catch (error) {
      console.error("Dashboard fetch error:", error)
      setMockData()
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const setMockData = () => {
    setChartData({
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      datasets: [
        { label: "New Employees", data: [12, 19, 15, 22, 18, 25] },
        { label: "Documents Processed", data: [8, 15, 12, 18, 22, 30] },
      ],
    })
    setStats({
      totalEmployees: 1245,
      activeEmployees: 1180,
      pendingEmployees: 65,
      documentsVerified: 3250,
      pendingDocuments: 120,
      rejectedDocuments: 45,
    })
  }

  const renderStatCard = (Icon, label, value, color = "text-primary") => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        <Icon className={`h-5 w-5 ${color}`} />
      </CardHeader>
      <CardContent>
        {loading ? <Skeleton className="h-6 w-16" /> : <div className="text-2xl font-bold">{value}</div>}
      </CardContent>
    </Card>
  )

  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <div className="flex items-center justify-between">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setRefreshing(true)
            fetchDashboardData()
          }}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <TabsContent value="overview" className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {renderStatCard(Users, "Total Employees", stats.totalEmployees)}
          {renderStatCard(UserCheck, "Active Employees", stats.activeEmployees)}
          {renderStatCard(Clock, "Pending Employees", stats.pendingEmployees)}
          {renderStatCard(CheckCircle2, "Documents Verified", stats.documentsVerified)}
          {renderStatCard(AlertTriangle, "Pending Documents", stats.pendingDocuments)}
          {renderStatCard(XCircle, "Rejected Documents", stats.rejectedDocuments)}
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Employee Trends</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && !chartData ? <FallbackChart /> : <DashboardChart data={chartData} />}
            </CardContent>
          </Card>

          <RecentEmployeesTable data={recentEmployees} loading={loading} />
        </div>
      </TabsContent>

      <TabsContent value="activity" className="space-y-4">
        <ActivityFeed data={activities} loading={loading} />
      </TabsContent>
    </Tabs>
  )
}
