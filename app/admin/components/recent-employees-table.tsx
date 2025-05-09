"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, AlertTriangle, Loader2, RefreshCw } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { CommentDialog } from "./comment-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Employee {
  id: string
  name: string
  email: string
  department: string
  status: string
  date?: string
}

interface RecentEmployeesTableProps {
  data: Employee[]
}

export function RecentEmployeesTable({ data }: RecentEmployeesTableProps) {
  const [employees, setEmployees] = useState<Employee[]>(data || [])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const { toast } = useToast()

  const loadEmployees = async (type = "recent") => {
    setLoading(true)
    try {
      const endpoint = `/api/admin/dashboard/recent?type=${type}&limit=10`
      const response = await fetch(endpoint)

      if (!response.ok) {
        throw new Error(`Failed to fetch employees: ${response.status}`)
      }

      const data = await response.json()

      if (data.success && data.data) {
        setEmployees(data.data)
      } else {
        throw new Error(data.error || "Failed to fetch employees")
      }
    } catch (error) {
      console.error("Failed to load employees:", error)
      toast({
        title: "Error",
        description: "Failed to load employees. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Handle manual refresh
  const handleRefresh = async () => {
    setRefreshing(true)
    const type = employees.some((emp) => emp.status === "pending_approval") ? "pending" : "recent"
    await loadEmployees(type)
    setRefreshing(false)

    toast({
      title: "Refreshed",
      description: "Employee data has been refreshed.",
    })
  }

  // Handle opening the approve dialog
  const handleOpenApproveDialog = (employee: Employee) => {
    setSelectedEmployee(employee)
    setShowApproveDialog(true)
  }

  // Handle opening the reject dialog
  const handleOpenRejectDialog = (employee: Employee) => {
    setSelectedEmployee(employee)
    setShowRejectDialog(true)
  }

  // Handle approving a pending employee with comment
  const handleApprove = async (comment: string) => {
    if (!selectedEmployee) return

    try {
      const response = await fetch(`/api/admin/pending/${selectedEmployee.id}/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ comment }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to approve employee")
      }

      // Refresh the list
      const type = employees.some((emp) => emp.status === "pending_approval") ? "pending" : "recent"
      await loadEmployees(type)

      toast({
        title: "Success",
        description: `${selectedEmployee.name} has been approved successfully.`,
      })
    } catch (error) {
      console.error("Failed to approve employee:", error)
      toast({
        title: "Error",
        description: "Failed to approve employee. Please try again.",
        variant: "destructive",
      })
      throw error // Re-throw to be caught by the CommentDialog
    }
  }

  // Handle rejecting a pending employee with comment
  const handleReject = async (comment: string) => {
    if (!selectedEmployee) return

    try {
      const response = await fetch(`/api/admin/pending/${selectedEmployee.id}/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ comment }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to reject employee")
      }

      // Refresh the list
      const type = employees.some((emp) => emp.status === "pending_approval") ? "pending" : "recent"
      await loadEmployees(type)

      toast({
        title: "Success",
        description: `${selectedEmployee.name} has been rejected.`,
      })
    } catch (error) {
      console.error("Failed to reject employee:", error)
      toast({
        title: "Error",
        description: "Failed to reject employee. Please try again.",
        variant: "destructive",
      })
      throw error // Re-throw to be caught by the CommentDialog
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" /> Active
          </Badge>
        )
      case "pending":
      case "pending_approval":
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
            <Clock className="h-3 w-3 mr-1" /> Pending
          </Badge>
        )
      case "document_verification":
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Clock className="h-3 w-3 mr-1" /> Verification
          </Badge>
        )
      case "inactive":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <AlertTriangle className="h-3 w-3 mr-1" /> Inactive
          </Badge>
        )
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800 hover:bg-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
      case "inactive":
        return "bg-gray-100 text-gray-800 hover:bg-gray-200"
      case "suspended":
        return "bg-red-100 text-red-800 hover:bg-red-200"
      default:
        return "bg-blue-100 text-blue-800 hover:bg-blue-200"
    }
  }

  // If no data, show a message
  if (!data || data.length === 0) {
    return <div className="text-center py-4 text-black font-medium">No recent employees</div>
  }

  return (
    <>
      <div className="overflow-x-auto">
        <div className="flex justify-end mb-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="text-xs"
          >
            {refreshing ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <RefreshCw className="h-3 w-3 mr-1" />}
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-[200px]">
            <Loader2 className="h-6 w-6 text-gray-500 animate-spin mr-2" />
            <span>Loading...</span>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-black font-bold">Name</TableHead>
                  <TableHead className="text-black font-bold">Department</TableHead>
                  <TableHead className="text-black font-bold">Status</TableHead>
                  <TableHead className="text-black font-bold">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell className="font-medium text-black">
                      <div>
                        <div className="font-bold">{employee.name}</div>
                        <div className="text-xs">{employee.email}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-black">{employee.department}</TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(employee.status)} font-medium`}>{employee.status}</Badge>
                    </TableCell>
                    <TableCell className="text-black">{employee.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Approve Dialog */}
      <CommentDialog
        isOpen={showApproveDialog}
        onClose={() => setShowApproveDialog(false)}
        onSubmit={handleApprove}
        title="Approve Employee"
        description={`Are you sure you want to approve ${selectedEmployee?.name}? This will move them to the active employees list.`}
        type="approve"
        entityName={selectedEmployee?.name || ""}
      />

      {/* Reject Dialog */}
      <CommentDialog
        isOpen={showRejectDialog}
        onClose={() => setShowRejectDialog(false)}
        onSubmit={handleReject}
        title="Reject Employee"
        description={`Are you sure you want to reject ${selectedEmployee?.name}? Please provide a reason for rejection.`}
        type="reject"
        entityName={selectedEmployee?.name || ""}
      />
    </>
  )
}
