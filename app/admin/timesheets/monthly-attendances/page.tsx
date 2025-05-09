import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Search } from "lucide-react"

export default function MonthlyAttendancesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Monthly Attendances</h1>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Attendance Report</CardTitle>
          <CardDescription>View attendance summary for a specific month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Month</label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background">
                <option value="1">January</option>
                <option value="2">February</option>
                <option value="3">March</option>
                <option value="4">April</option>
                <option value="5" selected>
                  May
                </option>
                <option value="6">June</option>
                <option value="7">July</option>
                <option value="8">August</option>
                <option value="9">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Year</label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background">
                <option value="2021">2021</option>
                <option value="2022">2022</option>
                <option value="2023" selected>
                  2023
                </option>
                <option value="2024">2024</option>
              </select>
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
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Present</TableHead>
                <TableHead>Absent</TableHead>
                <TableHead>Leave</TableHead>
                <TableHead>Late</TableHead>
                <TableHead>Early Departure</TableHead>
                <TableHead>Total Hours</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>John Doe</TableCell>
                <TableCell>IT</TableCell>
                <TableCell>18</TableCell>
                <TableCell>0</TableCell>
                <TableCell>2</TableCell>
                <TableCell>3</TableCell>
                <TableCell>1</TableCell>
                <TableCell>168.5</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Details
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Jane Smith</TableCell>
                <TableCell>HR</TableCell>
                <TableCell>20</TableCell>
                <TableCell>1</TableCell>
                <TableCell>0</TableCell>
                <TableCell>2</TableCell>
                <TableCell>0</TableCell>
                <TableCell>175.0</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Details
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Robert Johnson</TableCell>
                <TableCell>Finance</TableCell>
                <TableCell>21</TableCell>
                <TableCell>0</TableCell>
                <TableCell>0</TableCell>
                <TableCell>1</TableCell>
                <TableCell>2</TableCell>
                <TableCell>182.5</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Details
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Emily Davis</TableCell>
                <TableCell>Marketing</TableCell>
                <TableCell>15</TableCell>
                <TableCell>2</TableCell>
                <TableCell>4</TableCell>
                <TableCell>0</TableCell>
                <TableCell>0</TableCell>
                <TableCell>131.25</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Details
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Michael Wilson</TableCell>
                <TableCell>Operations</TableCell>
                <TableCell>19</TableCell>
                <TableCell>0</TableCell>
                <TableCell>2</TableCell>
                <TableCell>1</TableCell>
                <TableCell>3</TableCell>
                <TableCell>166.0</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    Details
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
