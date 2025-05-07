import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface Employee {
  id: string
  name: string
  email: string
  department: string
  status: string
  date: string
}

interface RecentEmployeesTableProps {
  employees?: Employee[]
}

export function RecentEmployeesTable({ employees = [] }: RecentEmployeesTableProps) {
  // If no employees are provided, show a sample set
  const displayEmployees =
    employees.length > 0
      ? employees
      : [
          {
            id: "EMP001",
            name: "Adebayo Johnson",
            email: "adebayo.j@example.gov.ng",
            department: "Finance",
            status: "Active",
            date: "2023-05-12",
          },
          {
            id: "EMP002",
            name: "Chioma Okafor",
            email: "chioma.o@example.gov.ng",
            department: "Human Resources",
            status: "Active",
            date: "2023-06-03",
          },
          {
            id: "EMP003",
            name: "Emeka Nwosu",
            email: "emeka.n@example.gov.ng",
            department: "IT",
            status: "Pending",
            date: "2023-06-15",
          },
          {
            id: "EMP004",
            name: "Fatima Ibrahim",
            email: "fatima.i@example.gov.ng",
            department: "Administration",
            status: "Active",
            date: "2023-05-28",
          },
          {
            id: "EMP005",
            name: "Gabriel Okonkwo",
            email: "gabriel.o@example.gov.ng",
            department: "Operations",
            status: "Pending",
            date: "2023-06-20",
          },
        ]

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayEmployees.map((employee) => (
            <TableRow key={employee.id}>
              <TableCell className="font-medium">{employee.id}</TableCell>
              <TableCell>{employee.name}</TableCell>
              <TableCell>{employee.department}</TableCell>
              <TableCell>
                <Badge variant={employee.status === "Active" ? "default" : "outline"}>{employee.status}</Badge>
              </TableCell>
              <TableCell>{new Date(employee.date).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
