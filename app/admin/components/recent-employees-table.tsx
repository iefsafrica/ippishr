"use client"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, AlertTriangle, MoreHorizontal, Loader2, RefreshCw } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from "@/components/ui/use-toast"
import { CommentDialog } from "./comment-dialog"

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
        ) : employees.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No employees found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left font-medium text-gray-500 py-2">Employee</th>
                <th className="text-left font-medium text-gray-500 py-2">Department</th>
                <th className="text-left font-medium text-gray-500 py-2">Status</th>
                <th className="text-right font-medium text-gray-500 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr
                  key={employee.id}
                  className={`border-b border-gray-100 hover:bg-gray-50 ${
                    // Highlight rows for employees submitted today
                    new Date(employee.date || "").toDateString() === new Date().toDateString() ? "bg-green-50" : ""
                  }`}
                >
                  <td className="py-3">
                    <div className="flex items-center">
                      <Avatar className="h-8 w-8 mr-3">
                        <AvatarImage
                          src={`/abstract-geometric-shapes.png?height=32&width=32&query=${encodeURIComponent(employee.name)}`}
                          alt={employee.name}
                        />
                        <AvatarFallback>{employee.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{employee.name}</div>
                        <div className="text-gray-500 text-xs">{employee.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3">{employee.department}</td>
                  <td className="py-3">{getStatusBadge(employee.status)}</td>
                  <td className="py-3 text-right">
                    {employee.status === "pending" || employee.status === "pending_approval" ? (
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-green-600"
                          onClick={() => handleOpenApproveDialog(employee)}
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span className="sr-only">Approve</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600"
                          onClick={() => handleOpenRejectDialog(employee)}
                        >
                          <AlertTriangle className="h-4 w-4" />
                          <span className="sr-only">Reject</span>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem>View details</DropdownMenuItem>
                            <DropdownMenuItem>View documents</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-green-600"
                              onClick={() => handleOpenApproveDialog(employee)}
                            >
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleOpenRejectDialog(employee)}>
                              Reject
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem>View details</DropdownMenuItem>
                          <DropdownMenuItem>Edit employee</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">Deactivate</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
