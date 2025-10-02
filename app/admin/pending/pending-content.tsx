"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Pagination } from "../components/pagination"
import {
  RefreshCw,
  Search,
  Filter,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
} from "lucide-react"
import { ClearPendingEmployeesButton } from "../components/clear-pending-employees-button"
import { useToast } from "@/components/ui/use-toast"
import { CommentDialog } from "../components/comment-dialog"
import { useRouter } from "next/navigation"

interface PendingEmployee {
  id: string
  registrationId?: string
  surname: string
  firstname: string
  email: string
  department?: string
  position?: string
  status: string
  source?: string
  submissionDate: string
  createdAt?: string
  updatedAt?: string
  missingFields?: string[]
  metadata?: any
}

interface PaginationProps {
  total: number
  page: number
  limit: number
  totalPages: number
}

interface PendingContentProps {
  pendingEmployees: PendingEmployee[]
  pagination: PaginationProps
  onPageChange: (page: number) => void
  onRefresh: () => void
}

export function PendingContent({ pendingEmployees, pagination, onPageChange, onRefresh }: PendingContentProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<PendingEmployee | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  // Function to get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending_approval":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <Clock className="mr-1 h-3 w-3" />
            Pending Approval
          </Badge>
        )
      case "approved":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="mr-1 h-3 w-3" />
            Approved
          </Badge>
        )
      case "rejected":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="mr-1 h-3 w-3" />
            Rejected
          </Badge>
        )
      case "document_verification":
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <FileText className="mr-1 h-3 w-3" />
            Document Verification
          </Badge>
        )
      case "data_incomplete":
        return (
          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
            <AlertCircle className="mr-1 h-3 w-3" />
            Data Incomplete
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getSourceBadge = (source: string) => {
    switch (source) {
      case "form":
        return (
          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
            Form Submission
          </Badge>
        )
      case "import":
        return (
          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
            Imported
          </Badge>
        )
      default:
        return <Badge variant="outline">{source}</Badge>
    }
  }

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A"
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) {
        return "Invalid Date"
      }
      return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date)
    } catch (error) {
      console.error("Error formatting date:", dateString, error)
      return "Invalid Date"
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // If your backend supports search, you should pass it in the query
    onRefresh()
  }

  const handleViewDetails = (employee: PendingEmployee) => {
    toast({
      title: "Employee Details",
      description: `Viewing details for ${employee.firstname} ${employee.surname}`,
    })
  }

  const handleProcess = (employee: PendingEmployee) => {
    setSelectedEmployee(employee)
    setIsApproveDialogOpen(true)
  }

  const handleApprove = async (comment: string) => {
    if (!selectedEmployee) return

    setIsProcessing(true)
    try {
      const response = await fetch(`/api/admin/pending/${selectedEmployee.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Employee Approved",
          description: `${selectedEmployee.firstname} ${selectedEmployee.surname} has been approved successfully.`,
        })
        onRefresh()
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to approve employee. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error approving employee:", error)
      toast({
        title: "Error",
        description: "Failed to approve employee. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
      setIsApproveDialogOpen(false)
    }
  }

  const handleReject = async (comment: string) => {
    if (!selectedEmployee) return

    setIsProcessing(true)
    try {
      const response = await fetch(`/api/admin/pending/${selectedEmployee.id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment }),
      })
      const data = await response.json()

      if (data.success) {
        toast({
          title: "Employee Rejected",
          description: `${selectedEmployee.firstname} ${selectedEmployee.surname} has been rejected.`,
        })
        onRefresh()
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to reject employee. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error rejecting employee:", error)
      toast({
        title: "Error",
        description: "Failed to reject employee. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
      setIsRejectDialogOpen(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Pending Employees</h1>
        <div className="flex items-center gap-2">
          <Button onClick={onRefresh} variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <ClearPendingEmployeesButton onSuccess={onRefresh} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <form onSubmit={handleSearch} className="flex w-full sm:w-auto gap-2">
          <Input
            placeholder="Search by name, email, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-[300px]"
          />
          <Button type="submit" variant="secondary">
            <Search className="h-4 w-4" />
            <span className="sr-only">Search</span>
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending_approval">Pending Approval</TabsTrigger>
          <TabsTrigger value="document_verification">Document Verification</TabsTrigger>
          <TabsTrigger value="data_incomplete">Data Incomplete</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {pendingEmployees.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-10">
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">No pending employees found</h3>
                  <p className="text-sm text-muted-foreground">There are no pending employees in the database.</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border rounded">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="py-2 px-4 text-left">Name</th>
                    <th className="py-2 px-4 text-left">Email</th>
                    <th className="py-2 px-4 text-left">Department</th>
                    <th className="py-2 px-4 text-left">Position</th>
                    <th className="py-2 px-4 text-left">Status</th>
                    <th className="py-2 px-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingEmployees
                    .filter(emp => emp.status !== "approved")
                    .map((emp) => (
                      <tr key={emp.id} className="border-b">
                        <td className="py-2 px-4">{emp.firstname} {emp.surname}</td>
                        <td className="py-2 px-4">{emp.email}</td>
                        <td className="py-2 px-4">{emp.department || "-"}</td>
                        <td className="py-2 px-4">{emp.position || "-"}</td>
                        <td className="py-2 px-4">{getStatusBadge(emp.status)}</td>
                        <td className="py-2 px-4">
                          <Button
                            className="bg-green-700 hover:bg-green-800 text-white"
                            size="sm"
                            onClick={() => handleProcess(emp)}
                          >
                            Approve
                          </Button>
                          <Button
                            className="ml-2 bg-red-600 hover:bg-red-700 text-white"
                            size="sm"
                            onClick={() => {
                              setSelectedEmployee(emp)
                              setIsRejectDialogOpen(true)
                            }}
                          >
                            Reject
                          </Button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <Pagination currentPage={pagination.page} totalPages={pagination.totalPages} onPageChange={onPageChange} />
          )}
        </TabsContent>

        <TabsContent value="pending_approval" className="space-y-4">
          {pendingEmployees.filter((employee) => employee.status === "pending_approval").length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-10">
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">No pending employees found</h3>
                  <p className="text-sm text-muted-foreground">
                    There are no pending employees with pending approval status.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pendingEmployees
                .filter((employee) => employee.status === "pending_approval")
                .map((employee) => (
                  <Card key={employee.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between">
                        <div>
                          <CardTitle>
                            {employee.surname || "Unknown"}, {employee.firstname || "Unknown"}
                          </CardTitle>
                          <CardDescription>{employee.email || "No email"}</CardDescription>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {getStatusBadge(employee.status || "unknown")}
                          {employee.source && getSourceBadge(employee.source)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        <div>
                          <span className="font-medium">Registration ID:</span>{" "}
                          {employee.registrationId || employee.id || "Unknown"}
                        </div>
                        {employee.department && (
                          <div>
                            <span className="font-medium">Department:</span> {employee.department}
                          </div>
                        )}
                        {employee.position && (
                          <div>
                            <span className="font-medium">Position:</span> {employee.position}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Submission Date:</span> {formatDate(employee.submissionDate)}
                        </div>
                      </div>
                      {employee.missingFields && employee.missingFields.length > 0 && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Missing Fields:</span> {employee.missingFields.join(", ")}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter>
                      <div className="flex justify-end gap-2 w-full">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(employee)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                        <Button variant="default" size="sm" onClick={() => handleProcess(employee)}>
                          Process
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="ml-2"
                          onClick={() => {
                            setSelectedEmployee(employee)
                            setIsRejectDialogOpen(true)
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="document_verification" className="space-y-4">
          {pendingEmployees.filter((employee) => employee.status === "document_verification").length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-10">
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">No document verification pending</h3>
                  <p className="text-sm text-muted-foreground">
                    There are no employees waiting for document verification.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pendingEmployees
                .filter((employee) => employee.status === "document_verification")
                .map((employee) => (
                  <Card key={employee.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between">
                        <div>
                          <CardTitle>
                            {employee.surname || "Unknown"}, {employee.firstname || "Unknown"}
                          </CardTitle>
                          <CardDescription>{employee.email || "No email"}</CardDescription>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {getStatusBadge(employee.status || "unknown")}
                          {employee.source && getSourceBadge(employee.source)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        <div>
                          <span className="font-medium">Registration ID:</span>{" "}
                          {employee.registrationId || employee.id || "Unknown"}
                        </div>
                        {employee.department && (
                          <div>
                            <span className="font-medium">Department:</span> {employee.department}
                          </div>
                        )}
                        {employee.position && (
                          <div>
                            <span className="font-medium">Position:</span> {employee.position}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Submission Date:</span> {formatDate(employee.submissionDate)}
                        </div>
                      </div>
                      {employee.missingFields && employee.missingFields.length > 0 && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Missing Fields:</span> {employee.missingFields.join(", ")}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter>
                      <div className="flex justify-end gap-2 w-full">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(employee)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                        <Button variant="default" size="sm" onClick={() => handleProcess(employee)}>
                          Process
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="ml-2"
                          onClick={() => {
                            setSelectedEmployee(employee)
                            setIsRejectDialogOpen(true)
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="data_incomplete" className="space-y-4">
          {pendingEmployees.filter((employee) => employee.status === "data_incomplete").length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-10">
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">No incomplete data</h3>
                  <p className="text-sm text-muted-foreground">There are no employees with incomplete data.</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pendingEmployees
                .filter((employee) => employee.status === "data_incomplete")
                .map((employee) => (
                  <Card key={employee.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between">
                        <div>
                          <CardTitle>
                            {employee.surname || "Unknown"}, {employee.firstname || "Unknown"}
                          </CardTitle>
                          <CardDescription>{employee.email || "No email"}</CardDescription>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {getStatusBadge(employee.status || "unknown")}
                          {employee.source && getSourceBadge(employee.source)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        <div>
                          <span className="font-medium">Registration ID:</span>{" "}
                          {employee.registrationId || employee.id || "Unknown"}
                        </div>
                        {employee.department && (
                          <div>
                            <span className="font-medium">Department:</span> {employee.department}
                          </div>
                        )}
                        {employee.position && (
                          <div>
                            <span className="font-medium">Position:</span> {employee.position}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Submission Date:</span> {formatDate(employee.submissionDate)}
                        </div>
                      </div>
                      {employee.missingFields && employee.missingFields.length > 0 && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Missing Fields:</span> {employee.missingFields.join(", ")}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter>
                      <div className="flex justify-end gap-2 w-full">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(employee)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                        <Button variant="default" size="sm" onClick={() => handleProcess(employee)}>
                          Process
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="ml-2"
                          onClick={() => {
                            setSelectedEmployee(employee)
                            setIsRejectDialogOpen(true)
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Approval Dialog */}
      <CommentDialog
        isOpen={isApproveDialogOpen}
        onClose={() => setIsApproveDialogOpen(false)}
        onSubmit={handleApprove}
        title="Approve Employee"
        description={`Are you sure you want to approve ${selectedEmployee?.firstname} ${selectedEmployee?.surname}?`}
        type="approve"
        entityName={`${selectedEmployee?.firstname || ""} ${selectedEmployee?.surname || ""}`}
      />

      {/* Rejection Dialog */}
      <CommentDialog
        isOpen={isRejectDialogOpen}
        onClose={() => setIsRejectDialogOpen(false)}
        onSubmit={handleReject}
        title="Reject Employee"
        description={`Please provide a reason for rejecting ${selectedEmployee?.firstname} ${selectedEmployee?.surname}.`}
        type="reject"
        entityName={`${selectedEmployee?.firstname || ""} ${selectedEmployee?.surname || ""}`}
      />
    </div>
  )
}
