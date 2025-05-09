import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar, Download, Search } from "lucide-react"
import { Input } from "@/components/ui/input"

export default function DateWiseAttendancesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Date-wise Attendances</h1>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Date Range</CardTitle>
          <CardDescription>View attendance records for a specific date range</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Start Date</label>
              <div className="relative">
                <Input type="date" defaultValue="2023-05-01" />
                <Calendar className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">End Date</label>
              <div className="relative">
                <Input type="date" defaultValue="2023-05-08" />
                <Calendar className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Department</label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background">
                <option value="all">All Departments</option>
                <option value="it">IT</option>
                <option value="hr">HR</option>
                <option value="finance">Finance</option>
                <option value="marketing">Marketing</option>
                <option value="operations">Operations</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button>
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Total Hours</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>EMP001</TableCell>
                <TableCell>John Doe</TableCell>
                <TableCell>IT</TableCell>
                <TableCell>2023-05-01</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Present</span>
                </TableCell>
                <TableCell>08:30 AM</TableCell>
                <TableCell>05:15 PM</TableCell>
                <TableCell>8.75</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP001</TableCell>
                <TableCell>John Doe</TableCell>
                <TableCell>IT</TableCell>
                <TableCell>2023-05-02</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Present</span>
                </TableCell>
                <TableCell>08:45 AM</TableCell>
                <TableCell>05:30 PM</TableCell>
                <TableCell>8.75</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP001</TableCell>
                <TableCell>John Doe</TableCell>
                <TableCell>IT</TableCell>
                <TableCell>2023-05-03</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">Leave</span>
                </TableCell>
                <TableCell>--</TableCell>
                <TableCell>--</TableCell>
                <TableCell>0.00</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP001</TableCell>
                <TableCell>John Doe</TableCell>
                <TableCell>IT</TableCell>
                <TableCell>2023-05-04</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Present</span>
                </TableCell>
                <TableCell>08:15 AM</TableCell>
                <TableCell>05:00 PM</TableCell>
                <TableCell>8.75</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP001</TableCell>
                <TableCell>John Doe</TableCell>
                <TableCell>IT</TableCell>
                <TableCell>2023-05-05</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">Late</span>
                </TableCell>
                <TableCell>09:30 AM</TableCell>
                <TableCell>06:15 PM</TableCell>
                <TableCell>8.75</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
