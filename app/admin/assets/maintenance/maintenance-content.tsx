"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { MaintenanceLogContent } from "./log/maintenance-log-content"
import { MaintenanceScheduleContent } from "./schedule/maintenance-schedule-content"
import { MaintenanceTypesContent } from "./types/maintenance-types-content"
import { Wrench, Calendar, ClipboardList, Settings } from "lucide-react"
import Link from "next/link"

export function MaintenanceContent() {
  const [activeTab, setActiveTab] = useState("dashboard")

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Asset Maintenance Management</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full max-w-3xl">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="log">Maintenance Log</TabsTrigger>
          <TabsTrigger value="types">Maintenance Types</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-lg font-medium">Maintenance Schedule</CardTitle>
                <Calendar className="h-5 w-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500 mb-4">Plan and manage upcoming maintenance tasks for all assets.</p>
                <Button variant="outline" className="w-full" onClick={() => setActiveTab("schedule")} asChild>
                  <Link href="/admin/assets/maintenance/schedule">View Schedule</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-lg font-medium">Maintenance Log</CardTitle>
                <ClipboardList className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500 mb-4">
                  Track and review completed maintenance activities and history.
                </p>
                <Button variant="outline" className="w-full" onClick={() => setActiveTab("log")} asChild>
                  <Link href="/admin/assets/maintenance/log">View Log</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-lg font-medium">Maintenance Types</CardTitle>
                <Settings className="h-5 w-5 text-purple-500" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500 mb-4">
                  Configure and manage different types of maintenance activities.
                </p>
                <Button variant="outline" className="w-full" onClick={() => setActiveTab("types")} asChild>
                  <Link href="/admin/assets/maintenance/types">Manage Types</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Maintenance Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center">
                      <Wrench className="h-5 w-5 text-blue-500 mr-2" />
                      <span className="font-medium">Total Maintenance Tasks</span>
                    </div>
                    <span className="text-lg font-bold">20</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center">
                      <Calendar className="h-5 w-5 text-yellow-500 mr-2" />
                      <span className="font-medium">Scheduled Maintenance</span>
                    </div>
                    <span className="text-lg font-bold">8</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center">
                      <ClipboardList className="h-5 w-5 text-green-500 mr-2" />
                      <span className="font-medium">Completed Maintenance</span>
                    </div>
                    <span className="text-lg font-bold">10</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Settings className="h-5 w-5 text-red-500 mr-2" />
                      <span className="font-medium">Overdue Maintenance</span>
                    </div>
                    <span className="text-lg font-bold">2</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="schedule">
          <MaintenanceScheduleContent />
        </TabsContent>

        <TabsContent value="log">
          <MaintenanceLogContent />
        </TabsContent>

        <TabsContent value="types">
          <MaintenanceTypesContent />
        </TabsContent>
      </Tabs>
    </div>
  )
}
