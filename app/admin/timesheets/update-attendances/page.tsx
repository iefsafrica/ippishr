import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Save, Calendar } from "lucide-react"
import { Input } from "@/components/ui/input"

export default function UpdateAttendancesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Update Attendances</h1>
        <Button size="sm">
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit Attendance Records</CardTitle>
          <CardDescription>Make corrections to employee attendance records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Date</label>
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
                <TableHead>Status</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>EMP001</TableCell>
                <TableCell>John Doe</TableCell>
                <TableCell>IT</TableCell>
                <TableCell>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background">
                    <option value="present" selected>
                      Present
                    </option>
                    <option value="absent">Absent</option>
                    <option value="leave">Leave</option>
                    <option value="late">Late</option>
                  </select>
                </TableCell>
                <TableCell>
                  <Input type="time" defaultValue="08:30" className="w-full" />
                </TableCell>
                <TableCell>
                  <Input type="time" defaultValue="17:15" className="w-full" />
                </TableCell>
                <TableCell>
                  <Input type="text" placeholder="Add notes" className="w-full" />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP002</TableCell>
                <TableCell>Jane Smith</TableCell>
                <TableCell>HR</TableCell>
                <TableCell>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background">
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="leave">Leave</option>
                    <option value="late" selected>
                      Late
                    </option>
                  </select>
                </TableCell>
                <TableCell>
                  <Input type="time" defaultValue="09:05" className="w-full" />
                </TableCell>
                <TableCell>
                  <Input type="time" defaultValue="18:00" className="w-full" />
                </TableCell>
                <TableCell>
                  <Input type="text" placeholder="Add notes" defaultValue="Traffic delay" className="w-full" />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP003</TableCell>
                <TableCell>Robert Johnson</TableCell>
                <TableCell>Finance</TableCell>
                <TableCell>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background">
                    <option value="present" selected>
                      Present
                    </option>
                    <option value="absent">Absent</option>
                    <option value="leave">Leave</option>
                    <option value="late">Late</option>
                  </select>
                </TableCell>
                <TableCell>
                  <Input type="time" defaultValue="08:00" className="w-full" />
                </TableCell>
                <TableCell>
                  <Input type="time" defaultValue="16:30" className="w-full" />
                </TableCell>
                <TableCell>
                  <Input type="text" placeholder="Add notes" className="w-full" />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP004</TableCell>
                <TableCell>Emily Davis</TableCell>
                <TableCell>Marketing</TableCell>
                <TableCell>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background">
                    <option value="present">Present</option>
                    <option value="absent" selected>
                      Absent
                    </option>
                    <option value="leave">Leave</option>
                    <option value="late">Late</option>
                  </select>
                </TableCell>
                <TableCell>
                  <Input type="time" className="w-full" disabled />
                </TableCell>
                <TableCell>
                  <Input type="time" className="w-full" disabled />
                </TableCell>
                <TableCell>
                  <Input type="text" placeholder="Add notes" defaultValue="Sick" className="w-full" />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>EMP005</TableCell>
                <TableCell>Michael Wilson</TableCell>
                <TableCell>Operations</TableCell>
                <TableCell>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background">
                    <option value="present" selected>
                      Present
                    </option>
                    <option value="absent">Absent</option>
                    <option value="leave">Leave</option>
                    <option value="late">Late</option>
                  </select>
                </TableCell>
                <TableCell>
                  <Input type="time" defaultValue="08:45" className="w-full" />
                </TableCell>
                <TableCell>
                  <Input type="time" defaultValue="17:30" className="w-full" />
                </TableCell>
                <TableCell>
                  <Input type="text" placeholder="Add notes" className="w-full" />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
