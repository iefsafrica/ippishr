import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Clock, Calendar, FileCheck, Upload, Building, CalendarDays, Briefcase } from "lucide-react"

export const metadata: Metadata = {
  title: "Timesheets | IPPIS Admin",
  description: "Manage employee attendance, leaves, and time tracking",
}

export default function TimesheetsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Timesheets Management</h2>
      </div>
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="leaves">Leaves</TabsTrigger>
          <TabsTrigger value="shifts">Shifts</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Attendance</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,248</div>
                <p className="text-xs text-muted-foreground">+12% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Leaves</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">+2 new requests today</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Shifts</CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">Morning, Evening, Night shifts</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Holidays</CardTitle>
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">Next: Independence Day</p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Attendance Overview</CardTitle>
                <CardDescription>Monthly attendance statistics for all employees</CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <div className="h-[300px] flex items-center justify-center bg-slate-50 rounded-md">
                  <p className="text-sm text-muted-foreground">Attendance chart will be displayed here</p>
                </div>
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Recent Leave Requests</CardTitle>
                <CardDescription>Latest employee leave applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center">
                      <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center mr-3">
                        <span className="text-sm font-medium">JD</span>
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium leading-none">John Doe</p>
                        <p className="text-sm text-muted-foreground">Sick Leave: May 10-12, 2023</p>
                      </div>
                      <div className="rounded-full px-2 py-1 text-xs bg-amber-100 text-amber-800">Pending</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="attendance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Attendances</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Daily Attendance</div>
                <p className="text-xs text-muted-foreground">View and manage daily attendance records</p>
                <div className="mt-4">
                  <a href="/admin/timesheets/attendances" className="text-sm text-blue-600 hover:underline">
                    Manage Attendances →
                  </a>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Date wise Attendances</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Date Filters</div>
                <p className="text-xs text-muted-foreground">View attendance records by specific dates</p>
                <div className="mt-4">
                  <a href="/admin/timesheets/date-wise-attendances" className="text-sm text-blue-600 hover:underline">
                    View Date wise Attendances →
                  </a>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Attendances</CardTitle>
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Monthly Reports</div>
                <p className="text-xs text-muted-foreground">View and export monthly attendance reports</p>
                <div className="mt-4">
                  <a href="/admin/timesheets/monthly-attendances" className="text-sm text-blue-600 hover:underline">
                    View Monthly Reports →
                  </a>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Update Attendances</CardTitle>
                <FileCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Bulk Updates</div>
                <p className="text-xs text-muted-foreground">Make corrections to attendance records</p>
                <div className="mt-4">
                  <a href="/admin/timesheets/update-attendances" className="text-sm text-blue-600 hover:underline">
                    Update Records →
                  </a>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Import Attendances</CardTitle>
                <Upload className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Bulk Import</div>
                <p className="text-xs text-muted-foreground">Import attendance data from CSV/Excel</p>
                <div className="mt-4">
                  <a href="/admin/timesheets/import-attendances" className="text-sm text-blue-600 hover:underline">
                    Import Data →
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="leaves" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Manage Leaves</CardTitle>
              <CardDescription>View and manage employee leave requests and balances</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center bg-slate-50 rounded-md">
                <div className="text-center space-y-4">
                  <Briefcase className="h-12 w-12 text-muted-foreground mx-auto" />
                  <div>
                    <p className="text-sm text-muted-foreground">Manage employee leave requests and balances</p>
                    <a
                      href="/admin/timesheets/manage-leaves"
                      className="text-sm text-blue-600 hover:underline mt-2 inline-block"
                    >
                      Go to Leave Management →
                    </a>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="shifts" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Office Shifts</CardTitle>
                <CardDescription>Manage office shift schedules and assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] flex items-center justify-center bg-slate-50 rounded-md">
                  <div className="text-center space-y-4">
                    <Building className="h-12 w-12 text-muted-foreground mx-auto" />
                    <div>
                      <p className="text-sm text-muted-foreground">Configure and assign office shifts</p>
                      <a
                        href="/admin/timesheets/office-shift"
                        className="text-sm text-blue-600 hover:underline mt-2 inline-block"
                      >
                        Manage Office Shifts →
                      </a>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Holidays</CardTitle>
                <CardDescription>Manage company holidays and special days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] flex items-center justify-center bg-slate-50 rounded-md">
                  <div className="text-center space-y-4">
                    <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto" />
                    <div>
                      <p className="text-sm text-muted-foreground">Set up company holidays and special days</p>
                      <a
                        href="/admin/timesheets/manage-holiday"
                        className="text-sm text-blue-600 hover:underline mt-2 inline-block"
                      >
                        Manage Holidays →
                      </a>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
