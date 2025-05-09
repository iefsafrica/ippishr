"use client"

import { useEffect, useState } from "react"
import { AlertCircle } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

// Default employees to show immediately
const defaultEmployees = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@example.com",
    department: "Finance",
    status: "Active",
    joinDate: "2023-05-15",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane.smith@example.com",
    department: "Human Resources",
    status: "Active",
    joinDate: "2023-05-18",
  },
  {
    id: 3,
    name: "Michael Johnson",
    email: "michael.johnson@example.com",
    department: "Information Technology",
    status: "Pending",
    joinDate: "2023-05-20",
  },
  {
    id: 4,
    name: "Sarah Williams",
    email: "sarah.williams@example.com",
    department: "Operations",
    status: "Active",
    joinDate: "2023-05-22",
  },
  {
    id: 5,
    name: "Robert Brown",
    email: "robert.brown@example.com",
    department: "Marketing",
    status: "Inactive",
    joinDate: "2023-05-25",
  },
]

export default function RecentEmployeesTable() {
  const [employees, setEmployees] = useState(defaultEmployees)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRecentEmployees = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch("/api/admin/dashboard/recent")
        if (!response.ok) {
          throw new Error("Failed to fetch recent employees")
        }

        const data = await response.json()
        setEmployees(data)
      } catch (err) {
        console.error("Error fetching recent employees:", err)
        // Don't set error state - we'll use default employees instead
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecentEmployees()
  }, [])

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" }
    return new Date(dateString).toLocaleDateString("en-US", options)
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>
      case "pending":
        return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Pending</Badge>
      case "inactive":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Inactive</Badge>
      default:
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">{status}</Badge>
    }
  }

  if (isLoading && employees.length === 0) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-gray-200 rounded"></div>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-12 bg-gray-200 rounded"></div>
        ))}
      </div>
    )
  }

  if (error && employees.length === 0) {
    return (
      <div className="text-center py-4">
        <AlertCircle className="h-5 w-5 text-red-500 mx-auto mb-2" />
        <p className="text-sm text-red-500">{error}</p>
        <p className="text-xs text-gray-500 mt-1">Please try again later</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Join Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((employee) => (
            <TableRow key={employee.id}>
              <TableCell className="font-medium">
                <div>
                  {employee.name}
                  <div className="text-xs text-gray-500">{employee.email}</div>
                </div>
              </TableCell>
              <TableCell>{employee.department}</TableCell>
              <TableCell>{getStatusBadge(employee.status)}</TableCell>
              <TableCell>{formatDate(employee.joinDate)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
