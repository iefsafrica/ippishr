"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Filter,
  MoreHorizontal,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Eye,
} from "lucide-react"
import { Pagination } from "../components/pagination"
import { useToast } from "@/components/ui/use-toast"
import { CommentDialog } from "../components/comment-dialog"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ClearAllDataButton } from "../components/clear-all-data-button"
import { ClearPendingEmployeesButton } from "../components/clear-pending-employees-button"
import { ExecuteClearScriptButton } from "../components/execute-clear-script-button"

interface PendingEmployee {
  id: string
  registrationId: string
  surname?: string
  firstname?: string
  email: string
  department?: string
  position?: string
  status: string
  submissionDate: string
  createdAt?: string
  updatedAt?: string
  missingFields?: string[]
  bvn?: string
  nin?: string
  title?: string
  otherNames?: string
  phoneNumber?: string
  dateOfBirth?: string
  sex?: string
  maritalStatus?: string
  stateOfOrigin?: string
  lga?: string
  employmentIdNo?: string
  serviceNo?: string
  fileNo?: string
  rankPosition?: string
  organization?: string
  employmentType?: string
  workLocation?: string
  dateOfFirstAppointment?: string
  gl?: string
  step?: string
  salaryStructure?: string
  cadre?: string
  nameOfBank?: string
  accountNumber?: string
  pfaName?: string
  rsapin?: string
  source?: string
  metadata?: Record<string, any>
}

interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface PendingContentProps {
  pendingEmployees: PendingEmployee[]
  pagination: PaginationInfo
  onPageChange: (page: number) => void
  onRefresh: () => void
}

export function PendingContent({ pendingEmployees, pagination, onPageChange, onRefresh }: PendingContentProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [refreshing, setRefreshing] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<PendingEmployee | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const { toast } = useToast()

  // Handle search
  const handleSearch = () => {
    // This would be implemented to call the parent's search function
    // For now, we'll just show a toast
    toast({
      title: "Search",
      description: `Searching for "${searchTerm}" with status filter "${statusFilter}"`,
    })
  }

  // Handle manual refresh
  const handleRefresh = async () => {
    setRefreshing(true)
    await onRefresh()
    setRefreshing(false)

    toast({
      title: "Refreshed",
      description: "Pending employee data has been refreshed.",
    })
  }

  // Handle opening the approve dialog
  const handleOpenApproveDialog = (employee: PendingEmployee) => {
    setSelectedEmployee(employee)
    setShowApproveDialog(true)
  }

  // Handle opening the reject dialog
  const handleOpenRejectDialog = (employee: PendingEmployee) => {
    setSelectedEmployee(employee)
    setShowRejectDialog(true)
  }

  // Handle opening the details dialog
  const handleOpenDetailsDialog = (employee: PendingEmployee) => {
    setSelectedEmployee(employee)
    setShowDetailsDialog(true)
  }

  // Get full name from surname and firstname
  const getFullName = (employee: PendingEmployee) => {
    const surname = employee.surname || ""
    const firstname = employee.firstname || ""
    return `${surname}, ${firstname}`.trim() || "Unknown"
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
      onRefresh()

      toast({
        title: "Success",
        description: `${getFullName(selectedEmployee)} has been approved successfully.`,
      })
    } catch (error) {
      console.error("Failed to approve employee:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : String(error),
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
      onRefresh()

      toast({
        title: "Success",
        description: `${getFullName(selectedEmployee)} has been rejected.`,
      })
    } catch (error) {
      console.error("Failed to reject employee:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      })
      throw error // Re-throw to be caught by the CommentDialog
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending_approval":
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
            <Clock className="h-3 w-3 mr-1" /> Pending Approval
          </Badge>
        )
      case "document_verification":
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Clock className="h-3 w-3 mr-1" /> Document Verification
          </Badge>
        )
      case "data_incomplete":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <AlertTriangle className="h-3 w-3 mr-1" /> Data Incomplete
          </Badge>
        )
      default:
        return (
          <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
            {status}
          </Badge>
        )
    }
  }

  // Format metadata for display
  const formatMetadataValue = (key: string, value: any) => {
    if (value === null || value === undefined || value === "") return "-"

    // Format date-like fields
    if (
      key.toLowerCase().includes("date") ||
      key.toLowerCase().includes("dob") ||
      key.toLowerCase() === "dateofbirth"
    ) {
      if (value && !isNaN(Date.parse(value))) {
        return new Date(value).toLocaleDateString()
      }
    }

    // Format boolean values
    if (typeof value === "boolean") {
      return value ? "Yes" : "No"
    }

    return String(value)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pending Employees</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Showing newest records first. Imported employees are automatically added to this list.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
          <ClearPendingEmployeesButton />
          <ClearAllDataButton />
          <ExecuteClearScriptButton />
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Pending Registrations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search pending employees..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="w-[180px]">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      <SelectValue placeholder="Status" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending_approval">Pending Approval</SelectItem>
                    <SelectItem value="document_verification">Document Verification</SelectItem>
                    <SelectItem value="data_incomplete">Data Incomplete</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingEmployees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No pending employees found.
                    </TableCell>
                  </TableRow>
                ) : (
                  pendingEmployees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage
                              src={`/abstract-geometric-shapes.png?height=36&width=36&query=${encodeURIComponent(
                                getFullName(employee),
                              )}`}
                              alt={getFullName(employee)}
                            />
                            <AvatarFallback>
                              {employee.surname ? employee.surname.substring(0, 1) : ""}
                              {employee.firstname ? employee.firstname.substring(0, 1) : ""}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">
                              {employee.surname || ""}, {employee.firstname || ""}
                            </div>
                            <div className="text-sm text-muted-foreground">{employee.email}</div>
                            {employee.phoneNumber && (
                              <div className="text-xs text-muted-foreground">{employee.phoneNumber}</div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {employee.department || "N/A"}
                        {employee.organization && employee.department !== employee.organization && (
                          <div className="text-xs text-muted-foreground">{employee.organization}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        {employee.position || employee.rankPosition || "N/A"}
                        {employee.employmentType && (
                          <div className="text-xs text-muted-foreground">{employee.employmentType}</div>
                        )}
                      </TableCell>
                      <TableCell>{getStatusBadge(employee.status)}</TableCell>
                      <TableCell>
                        {new Date(employee.submissionDate).toLocaleDateString()}
                        {employee.source && (
                          <div className="text-xs text-muted-foreground">Source: {employee.source}</div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleOpenDetailsDialog(employee)}
                                >
                                  <Eye className="h-4 w-4" />
                                  <span className="sr-only">View Details</span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>View Details</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-green-600"
                                  onClick={() => handleOpenApproveDialog(employee)}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                  <span className="sr-only">Approve</span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Approve</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-red-600"
                                  onClick={() => handleOpenRejectDialog(employee)}
                                >
                                  <AlertTriangle className="h-4 w-4" />
                                  <span className="sr-only">Reject</span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Reject</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleOpenDetailsDialog(employee)}>
                                <Eye className="h-4 w-4 mr-2" /> View details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-green-600"
                                onClick={() => handleOpenApproveDialog(employee)}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" /> Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => handleOpenRejectDialog(employee)}
                              >
                                <AlertTriangle className="h-4 w-4 mr-2" /> Reject
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {pagination.totalPages > 0 && (
            <div className="mt-4 flex items-center justify-end">
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={onPageChange}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <CommentDialog
        isOpen={showApproveDialog}
        onClose={() => setShowApproveDialog(false)}
        onSubmit={handleApprove}
        title="Approve Employee"
        description={`Are you sure you want to approve ${
          selectedEmployee ? getFullName(selectedEmployee) : ""
        }? This will move them to the active employees list.`}
        type="approve"
        entityName={selectedEmployee ? getFullName(selectedEmployee) : ""}
      />

      {/* Reject Dialog */}
      <CommentDialog
        isOpen={showRejectDialog}
        onClose={() => setShowRejectDialog(false)}
        onSubmit={handleReject}
        title="Reject Employee"
        description={`Are you sure you want to reject ${
          selectedEmployee ? getFullName(selectedEmployee) : ""
        }? Please provide a reason for rejection.`}
        type="reject"
        entityName={selectedEmployee ? getFullName(selectedEmployee) : ""}
      />

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Employee Details</DialogTitle>
            <DialogDescription>
              Complete information for {selectedEmployee ? getFullName(selectedEmployee) : ""}
            </DialogDescription>
          </DialogHeader>

          {selectedEmployee && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="font-medium text-sm text-muted-foreground">Basic Information</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-sm font-medium">Registration ID</div>
                    <div className="text-sm">{selectedEmployee.registrationId}</div>

                    <div className="text-sm font-medium">Surname</div>
                    <div className="text-sm">{selectedEmployee.surname || "N/A"}</div>

                    <div className="text-sm font-medium">First Name</div>
                    <div className="text-sm">{selectedEmployee.firstname || "N/A"}</div>

                    <div className="text-sm font-medium">Email</div>
                    <div className="text-sm">{selectedEmployee.email}</div>

                    <div className="text-sm font-medium">Department</div>
                    <div className="text-sm">{selectedEmployee.department || "-"}</div>

                    <div className="text-sm font-medium">Position</div>
                    <div className="text-sm">{selectedEmployee.position || "-"}</div>

                    <div className="text-sm font-medium">Status</div>
                    <div className="text-sm">{getStatusBadge(selectedEmployee.status)}</div>

                    <div className="text-sm font-medium">Submission Date</div>
                    <div className="text-sm">{new Date(selectedEmployee.submissionDate).toLocaleString()}</div>
                  </div>
                </div>

                {selectedEmployee.metadata && Object.keys(selectedEmployee.metadata).length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-medium text-sm text-muted-foreground">Additional Information</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(selectedEmployee.metadata)
                        .filter(
                          ([key]) =>
                            !["surname", "firstname", "email", "department", "position"].includes(key.toLowerCase()),
                        )
                        .map(([key, value]) => (
                          <React.Fragment key={key}>
                            <div className="text-sm font-medium capitalize">
                              {key.replace(/([A-Z])/g, " $1").trim()}
                            </div>
                            <div className="text-sm">{formatMetadataValue(key, value)}</div>
                          </React.Fragment>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
                  Close
                </Button>
                <Button
                  variant="default"
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setShowDetailsDialog(false)
                    handleOpenApproveDialog(selectedEmployee)
                  }}
                >
                  <CheckCircle className="h-4 w-4 mr-2" /> Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
