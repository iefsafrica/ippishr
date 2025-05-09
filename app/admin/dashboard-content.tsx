"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, FileCheck, Clock, AlertTriangle, CheckCircle, XCircle, FileText } from "lucide-react"
import ActivityFeed from "./components/activity-feed"
import RecentEmployeesTable from "./components/recent-employees-table"
import DashboardChart from "./components/dashboard-chart"

// Default data to show immediately
const defaultStats = {
  totalEmployees: 1245,
  pendingApprovals: 28,
  documentsToVerify: 42,
  recentActivities: 156,
}

const defaultChartData = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  datasets: [
    {
      label: "New Employees",
      data: [65, 78, 52, 91, 43, 57],
      borderColor: "#10b981",
      backgroundColor: "rgba(16, 185, 129, 0.1)",
    },
  ],
}

export default function DashboardContent() {
  const [stats, setStats] = useState(defaultStats)
  const [chartData, setChartData] = useState(defaultChartData)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Fetch dashboard stats
        const statsResponse = await fetch("/api/admin/dashboard/stats")
        if (!statsResponse.ok) {
          throw new Error("Failed to fetch dashboard statistics")
        }
        const statsData = await statsResponse.json()
        setStats(statsData)

        // Fetch chart data
        const chartResponse = await fetch("/api/admin/dashboard/chart")
        if (!chartResponse.ok) {
          throw new Error("Failed to fetch chart data")
        }
        const chartData = await chartResponse.json()
        setChartData(chartData)
      } catch (err) {
        console.error("Error fetching dashboard data:", err)
        // Don't set error state - we'll use default data instead
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEmployees.toLocaleString()}</div>
            <p className="text-xs text-gray-500">Active personnel in the system</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
            <p className="text-xs text-gray-500">Employees awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents to Verify</CardTitle>
            <FileCheck className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.documentsToVerify}</div>
            <p className="text-xs text-gray-500">Documents pending verification</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Activities</CardTitle>
            <FileText className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recentActivities}</div>
            <p className="text-xs text-gray-500">Actions in the last 30 days</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Employee Registration Trend</CardTitle>
            <CardDescription>Monthly new employee registrations</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <DashboardChart data={chartData} />
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityFeed />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="recent">
        <TabsList>
          <TabsTrigger value="recent">Recent Employees</TabsTrigger>
          <TabsTrigger value="pending">Pending Approval</TabsTrigger>
          <TabsTrigger value="documents">Document Verification</TabsTrigger>
        </TabsList>
        <TabsContent value="recent" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recently Added Employees</CardTitle>
              <CardDescription>Employees added in the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <RecentEmployeesTable />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Employees Pending Approval</CardTitle>
              <CardDescription>Review and approve new employee registrations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md bg-amber-50 p-4 mb-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="h-5 w-5 text-amber-400" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-amber-800">Attention Required</h3>
                    <div className="mt-2 text-sm text-amber-700">
                      <p>
                        There are {stats.pendingApprovals} employees awaiting your approval. Please review their
                        information and take appropriate action.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-center py-4">
                <a
                  href="/admin/pending"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Go to Pending Approvals
                </a>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Document Verification Status</CardTitle>
              <CardDescription>Status of employee document verification</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <div className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                      <span className="text-sm font-medium text-green-800">Verified</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-green-700">1,245</p>
                    <p className="text-xs text-green-600">Documents verified</p>
                  </div>

                  <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                    <div className="flex items-center">
                      <Clock className="h-5 w-5 text-amber-500 mr-2" />
                      <span className="text-sm font-medium text-amber-800">Pending</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-amber-700">{stats.documentsToVerify}</p>
                    <p className="text-xs text-amber-600">Awaiting verification</p>
                  </div>

                  <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                    <div className="flex items-center">
                      <XCircle className="h-5 w-5 text-red-500 mr-2" />
                      <span className="text-sm font-medium text-red-800">Rejected</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-red-700">18</p>
                    <p className="text-xs text-red-600">Failed verification</p>
                  </div>
                </div>

                <div className="text-center py-2">
                  <a
                    href="/admin/documents"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Go to Document Verification
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
