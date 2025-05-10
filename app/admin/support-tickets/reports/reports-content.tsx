"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Download, Filter, Printer, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { DatePickerWithRange } from "./date-range-picker"

export default function ReportsContent() {
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: new Date(new Date().setDate(new Date().getDate() - 30)),
    to: new Date(),
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Support Ticket Reports</h1>
          <p className="text-muted-foreground">Analyze support ticket metrics and performance</p>
        </div>
        <div className="flex items-center gap-2">
          <DatePickerWithRange dateRange={dateRange} setDateRange={setDateRange} />
          <Button variant="outline" size="icon">
            <RefreshCw className="h-4 w-4" />
            <span className="sr-only">Refresh data</span>
          </Button>
          <Button variant="outline" size="icon">
            <Printer className="h-4 w-4" />
            <span className="sr-only">Print report</span>
          </Button>
          <Button variant="outline" size="icon">
            <Download className="h-4 w-4" />
            <span className="sr-only">Download report</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Tickets" value="1,248" change="+12.5%" trend="up" description="vs. previous period" />
        <MetricCard title="Open Tickets" value="186" change="-3.2%" trend="down" description="vs. previous period" />
        <MetricCard
          title="Avg. Response Time"
          value="4.2h"
          change="+0.8h"
          trend="up"
          description="vs. previous period"
        />
        <MetricCard title="Resolution Rate" value="92.4%" change="+2.1%" trend="up" description="vs. previous period" />
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="agents">Agents</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Select defaultValue="department">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="it">IT Department</SelectItem>
                <SelectItem value="hr">HR Department</SelectItem>
                <SelectItem value="finance">Finance Department</SelectItem>
                <SelectItem value="operations">Operations</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </div>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Ticket Volume</CardTitle>
                <CardDescription>Daily ticket volume over time</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Ticket Volume Chart</p>
                  <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Resolution Time</CardTitle>
                <CardDescription>Average time to resolve tickets</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Resolution Time Chart</p>
                  <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Ticket Status Distribution</CardTitle>
              <CardDescription>Current distribution of tickets by status</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Status Distribution Chart</p>
                <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>First Response Time</CardTitle>
                <CardDescription>Average time to first response</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">First Response Time Chart</p>
                  <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>SLA Compliance</CardTitle>
                <CardDescription>Percentage of tickets meeting SLA</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">SLA Compliance Chart</p>
                  <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Customer Satisfaction</CardTitle>
              <CardDescription>Satisfaction ratings over time</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Customer Satisfaction Chart</p>
                <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Tickets by Category</CardTitle>
                <CardDescription>Distribution of tickets across categories</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Categories Chart</p>
                  <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Resolution Time by Category</CardTitle>
                <CardDescription>Average resolution time per category</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Resolution by Category Chart</p>
                  <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle>Top Issue Categories</CardTitle>
                <CardDescription>Categories with the most tickets</CardDescription>
              </div>
              <Select defaultValue="count">
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="count">Count</SelectItem>
                  <SelectItem value="time">Avg. Time</SelectItem>
                  <SelectItem value="satisfaction">Satisfaction</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { category: "Login Issues", count: 248, percentage: 19.8 },
                  { category: "Data Access", count: 186, percentage: 14.9 },
                  { category: "Report Generation", count: 142, percentage: 11.4 },
                  { category: "Password Reset", count: 128, percentage: 10.3 },
                  { category: "System Performance", count: 112, percentage: 9.0 },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">{item.category}</p>
                      <p className="text-sm text-muted-foreground">{item.count} tickets</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-[100px] h-2 bg-muted overflow-hidden rounded-full">
                        <div className="h-full bg-primary" style={{ width: `${item.percentage}%` }} />
                      </div>
                      <span className="text-sm font-medium">{item.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="agents" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Agent Performance</CardTitle>
                <CardDescription>Tickets resolved per agent</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Agent Performance Chart</p>
                  <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Response Time by Agent</CardTitle>
                <CardDescription>Average response time per agent</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center bg-muted/20">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Response Time Chart</p>
                  <p className="text-xs text-muted-foreground mt-1">(Chart visualization would appear here)</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Top Performing Agents</CardTitle>
              <CardDescription>Agents with highest resolution rates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Adebayo Johnson", tickets: 142, satisfaction: 4.8 },
                  { name: "Chioma Okonkwo", tickets: 128, satisfaction: 4.7 },
                  { name: "Emmanuel Nwachukwu", tickets: 112, satisfaction: 4.9 },
                  { name: "Fatima Ibrahim", tickets: 98, satisfaction: 4.6 },
                  { name: "Oluwaseun Adeyemi", tickets: 86, satisfaction: 4.8 },
                ].map((agent, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <span className="text-sm font-medium">
                          {agent.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{agent.name}</p>
                        <p className="text-sm text-muted-foreground">{agent.tickets} tickets resolved</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {Array(5)
                          .fill(0)
                          .map((_, i) => (
                            <svg
                              key={i}
                              className={`w-4 h-4 ${i < Math.floor(agent.satisfaction) ? "text-yellow-400" : "text-gray-300"}`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                      </div>
                      <span className="text-sm font-medium">{agent.satisfaction}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

interface MetricCardProps {
  title: string
  value: string
  change: string
  trend: "up" | "down"
  description: string
}

function MetricCard({ title, value, change, trend, description }: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground flex items-center mt-1">
          <Badge variant={trend === "up" ? "default" : "destructive"} className="mr-1 px-1 py-0 h-4">
            {change}
          </Badge>
          {description}
        </p>
      </CardContent>
    </Card>
  )
}
