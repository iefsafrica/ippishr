import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { UserCheck, FileUp, Download } from "lucide-react"

export default function AttendancesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Attendances</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <FileUp className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button size="sm">
            <UserCheck className="mr-2 h-4 w-4" />
            Mark Attendance
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daily Attendance Records</CardTitle>
          <CardDescription>View and manage employee attendance records</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>EMP001</TableCell>
                <TableCell>John Doe</TableCell>
                <TableCell>IT</TableCell>
                <TableCell>2023-05-08</TableCell>
                <TableCell>08:30 AM</TableCell>
                <TableCell>05:15 PM</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Present</span>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP002</TableCell>
                <TableCell>Jane Smith</TableCell>
                <TableCell>HR</TableCell>
                <TableCell>2023-05-08</TableCell>
                <TableCell>09:05 AM</TableCell>
                <TableCell>06:00 PM</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">Late</span>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP003</TableCell>
                <TableCell>Robert Johnson</TableCell>
                <TableCell>Finance</TableCell>
                <TableCell>2023-05-08</TableCell>
                <TableCell>08:00 AM</TableCell>
                <TableCell>04:30 PM</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Present</span>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP004</TableCell>
                <TableCell>Emily Davis</TableCell>
                <TableCell>Marketing</TableCell>
                <TableCell>2023-05-08</TableCell>
                <TableCell>--</TableCell>
                <TableCell>--</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">Absent</span>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP005</TableCell>
                <TableCell>Michael Wilson</TableCell>
                <TableCell>Operations</TableCell>
                <TableCell>2023-05-08</TableCell>
                <TableCell>08:45 AM</TableCell>
                <TableCell>05:30 PM</TableCell>
                <TableCell>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Present</span>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
