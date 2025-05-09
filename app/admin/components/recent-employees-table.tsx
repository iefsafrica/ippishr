"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, AlertTriangle, Loader2, RefreshCw, Eye, MoreHorizontal, Users } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { CommentDialog } from "./comment-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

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
          <Badge className="bg-green-100 text-green-800 border-green-200 hover:bg-green-200">
            <CheckCircle className="h-3 w-3 mr-1" /> Active
          </Badge>
        )
      case "pending":
      case "pending_approval":
        return (
          <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200">
            <Clock className="h-3 w-3 mr-1" /> Pending
          </Badge>
        )
      case "document_verification":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200">
            <Clock className="h-3 w-3 mr-1" /> Verification
          </Badge>
        )
      case "inactive":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200 hover:bg-red-200">
            <AlertTriangle className="h-3 w-3 mr-1" /> Inactive
          </Badge>
        )
      default:
        return null
    }
  }

  // If no data, show a message
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
        <div className="flex flex-col items-center justify-center">
          <Users className="h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No employees found</h3>
          <p className="text-sm text-gray-500 mb-4">There are no recent employees to display</p>
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing} className="text-xs">
            {refreshing ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <RefreshCw className="h-3 w-3 mr-1" />}
            Refresh
          </Button>
        </div>
      </div>
    )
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
            <Loader2 className="h-6 w-6 text-primary animate-spin mr-2" />
            <span className="text-gray-600">Loading employees...</span>
          </div>
        ) : (
          <div className="rounded-lg border border-gray-200 overflow-hidden">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-gray-700 font-semibold">Name</TableHead>
                  <TableHead className="text-gray-700 font-semibold">Department</TableHead>
                  <TableHead className="text-gray-700 font-semibold">Status</TableHead>
                  <TableHead className="text-gray-700 font-semibold">Date</TableHead>
                  <TableHead className="text-gray-700 font-semibold w-[60px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((employee) => (
                  <TableRow key={employee.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium text-gray-900">
                      <div>
                        <div className="font-semibold">{employee.name}</div>
                        <div className="text-xs text-gray-500">{employee.email}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-700">{employee.department}</TableCell>
                    <TableCell>{getStatusBadge(employee.status)}</TableCell>
                    <TableCell className="text-gray-700">{employee.date}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px]">
                          <DropdownMenuItem className="text-gray-700 cursor-pointer">
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          {employee.status === "pending" && (
                            <>
                              <DropdownMenuItem
                                className="text-green-700 cursor-pointer"
                                onClick={() => handleOpenApproveDialog(employee)}
                              >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-700 cursor-pointer"
                                onClick={() => handleOpenRejectDialog(employee)}
                              >
                                <AlertTriangle className="mr-2 h-4 w-4" />
                                Reject
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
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
