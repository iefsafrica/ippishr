"use client"

import { CardDescription } from "@/components/ui/card"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, CheckCircle, XCircle, Clock, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RecentEmployeesTable } from "./components/recent-employees-table"
import { ActivityFeed } from "./components/activity-feed"
import { DashboardChart } from "./components/dashboard-chart"

export default function DashboardContent() {
  const [stats, setStats] = useState({
    totalEmployees: 1250,
    pendingRegistrations: 28,
    documentsVerified: 3567,
    documentsRejected: 42,
    documentsAwaitingVerification: 145,
  })
  const [activities, setActivities] = useState([
    {
      id: 1,
      action: "approved",
      user: "Admin User",
      timestamp: "10 minutes ago",
      type: "approval",
      description: "Approved employee registration for Alice Johnson",
    },
    {
      id: 2,
      action: "verified",
      user: "Admin User",
      timestamp: "25 minutes ago",
      type: "document",
      description: "Verified educational certificate for John Doe",
    },
    {
      id: 3,
      action: "rejected",
      user: "Admin User",
      timestamp: "1 hour ago",
      type: "rejection",
      description: "Rejected document upload from Sarah Williams",
    },
  ])
  const [recentEmployees, setRecentEmployees] = useState([
    {
      id: 1,
      name: "John Doe",
      department: "IT",
      position: "Software Engineer",
      status: "active",
      registrationDate: "2023-05-15",
    },
    {
      id: 2,
      name: "Jane Smith",
      department: "HR",
      position: "HR Manager",
      status: "pending",
      registrationDate: "2023-05-14",
    },
    {
      id: 3,
      name: "Michael Johnson",
      department: "Finance",
      position: "Financial Analyst",
      status: "inactive",
      registrationDate: "2023-05-10",
    },
  ])
  const [chartData, setChartData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      setIsLoading(false)
      setChartData({
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [
          {
            label: "Registrations",
            data: [65, 78, 52, 91, 43, 56],
          },
        ],
      })
    }, 1000)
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
            <div className="text-2xl font-bold">{isLoading ? "..." : stats.totalEmployees}</div>
            <p className="text-xs text-gray-500">+201 since last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Registrations</CardTitle>
            <Clock className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? "..." : stats.pendingRegistrations}</div>
            <p className="text-xs text-gray-500">+12% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Documents Verified</CardTitle>
            <CheckCircle className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? "..." : stats.documentsVerified}</div>
            <p className="text-xs text-gray-500">+10% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Documents Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? "..." : stats.documentsRejected}</div>
            <p className="text-xs text-gray-500">-3% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Registration Trends</CardTitle>
            <CardDescription>Monthly new registrations and verifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[350px]">
              {chartData ? (
                <DashboardChart data={chartData} />
              ) : (
                <div className="flex items-center justify-center h-full">Loading chart...</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system activities</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityFeed activities={activities} />
          </CardContent>
          <Button variant="outline" className="w-full justify-start">
            <RefreshCw className="mr-2 h-4 w-4" />
            View All Activities
          </Button>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Employees</CardTitle>
          <CardDescription>Newly registered employees</CardDescription>
        </CardHeader>
        <CardContent>
          <RecentEmployeesTable data={recentEmployees} />
        </CardContent>
      </Card>
    </div>
  )
}
