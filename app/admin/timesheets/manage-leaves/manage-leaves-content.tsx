"use client"

import { useState } from "react"
import { EnhancedDataTable } from "@/app/admin/components/enhanced-data-table"
import { EnhancedForm, type FormField } from "@/app/admin/components/enhanced-form"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { format, differenceInDays } from "date-fns"
import { Check, X } from "lucide-react"

export function ManageLeavesContent() {
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Mock data for demonstration
  const leaveData = [
    {
      id: "1",
      employeeId: "EMP001",
      employeeName: "John Doe",
      department: "IT",
      leaveType: "Annual Leave",
      fromDate: "2023-05-15",
      toDate: "2023-05-19",
      reason: "Family vacation",
      status: "approved",
      appliedOn: "2023-05-01",
    },
    {
      id: "2",
      employeeId: "EMP002",
      employeeName: "Jane Smith",
      department: "HR",
      leaveType: "Sick Leave",
      fromDate: "2023-05-08",
      toDate: "2023-05-09",
      reason: "Not feeling well",
      status: "approved",
      appliedOn: "2023-05-07",
    },
    {
      id: "3",
      employeeId: "EMP003",
      employeeName: "Robert Johnson",
      department: "Finance",
      leaveType: "Casual Leave",
      fromDate: "2023-05-22",
      toDate: "2023-05-22",
      reason: "Personal work",
      status: "pending",
      appliedOn: "2023-05-10",
    },
    {
      id: "4",
      employeeId: "EMP004",
      employeeName: "Emily Davis",
      department: "Marketing",
      leaveType: "Maternity Leave",
      fromDate: "2023-06-01",
      toDate: "2023-08-31",
      reason: "Maternity leave",
      status: "approved",
      appliedOn: "2023-04-15",
    },
    {
      id: "5",
      employeeId: "EMP005",
      employeeName: "Michael Wilson",
      department: "Operations",
      leaveType: "Annual Leave",
      fromDate: "2023-05-25",
      toDate: "2023-05-26",
      reason: "Short break",
      status: "rejected",
      appliedOn: "2023-05-12",
      rejectionReason: "Insufficient staff during this period",
    },
  ]

  const columns = [
    {
      key: "employeeName",
      label: "Employee",
      sortable: true,
    },
    {
      key: "department",
      label: "Department",
      sortable: true,
    },
    {
      key: "leaveType",
      label: "Leave Type",
      sortable: true,
    },
    {
      key: "fromDate",
      label: "From Date",
      sortable: true,
      render: (value: string) => format(new Date(value), "PPP"),
    },
    {
      key: "toDate",
      label: "To Date",
      sortable: true,
      render: (value: string) => format(new Date(value), "PPP"),
    },
    {
      key: "days",
      label: "Days",
      sortable: false,
      render: (_: any, row: any) => {
        const days = differenceInDays(new Date(row.toDate), new Date(row.fromDate)) + 1
        return days
      },
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (value: string) => {
        const statusStyles = {
          approved: "bg-green-100 text-green-800",
          pending: "bg-yellow-100 text-yellow-800",
          rejected: "bg-red-100 text-red-800",
        }
        const style = statusStyles[value as keyof typeof statusStyles] || "bg-gray-100 text-gray-800"
        return <Badge className={`${style} capitalize`}>{value}</Badge>
      },
    },
    {
      key: "appliedOn",
      label: "Applied On",
      sortable: true,
      render: (value: string) => format(new Date(value), "PPP"),
    },
  ]

  const filterOptions = [
    {
      id: "department",
      label: "Department",
      type: "select" as const,
      options: [
        { value: "IT", label: "IT" },
        { value: "HR", label: "HR" },
        { value: "Finance", label: "Finance" },
        { value: "Marketing", label: "Marketing" },
        { value: "Operations", label: "Operations" },
      ],
    },
    {
      id: "leaveType",
      label: "Leave Type",
      type: "select" as const,
      options: [
        { value: "Annual Leave", label: "Annual Leave" },
        { value: "Sick Leave", label: "Sick Leave" },
        { value: "Casual Leave", label: "Casual Leave" },
        { value: "Maternity Leave", label: "Maternity Leave" },
        { value: "Paternity Leave", label: "Paternity Leave" },
        { value: "Bereavement Leave", label: "Bereavement Leave" },
      ],
    },
    {
      id: "status",
      label: "Status",
      type: "select" as const,
      options: [
        { value: "approved", label: "Approved" },
        { value: "pending", label: "Pending" },
        { value: "rejected", label: "Rejected" },
      ],
    },
  ]

  const formFields: FormField[] = [
    {
      name: "employeeId",
      label: "Employee",
      type: "select",
      required: true,
      options: [
        { value: "EMP001", label: "EMP001 - John Doe" },
        { value: "EMP002", label: "EMP002 - Jane Smith" },
        { value: "EMP003", label: "EMP003 - Robert Johnson" },
        { value: "EMP004", label: "EMP004 - Emily Davis" },
        { value: "EMP005", label: "EMP005 - Michael Wilson" },
      ],
    },
    {
      name: "leaveType",
      label: "Leave Type",
      type: "select",
      required: true,
      options: [
        { value: "Annual Leave", label: "Annual Leave" },
        { value: "Sick Leave", label: "Sick Leave" },
        { value: "Casual Leave", label: "Casual Leave" },
        { value: "Maternity Leave", label: "Maternity Leave" },
        { value: "Paternity Leave", label: "Paternity Leave" },
        { value: "Bereavement Leave", label: "Bereavement Leave" },
      ],
    },
    {
      name: "fromDate",
      label: "From Date",
      type: "date",
      required: true,
    },
    {
      name: "toDate",
      label: "To Date",
      type: "date",
      required: true,
    },
    {
      name: "reason",
      label: "Reason",
      type: "textarea",
      required: true,
      placeholder: "Enter reason for leave",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: [
        { value: "pending", label: "Pending" },
        { value: "approved", label: "Approved" },
        { value: "rejected", label: "Rejected" },
      ],
    },
  ]

  const handleAdd = () => {
    setAddDialogOpen(true)
  }

  const handleEdit = (id: string) => {
    const item = leaveData.find((item) => item.id === id)
    setSelectedItem(item)
    setEditDialogOpen(true)
  }

  const handleView = (id: string) => {
    const item = leaveData.find((item) => item.id === id)
    setSelectedItem(item)
    setViewDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    console.log("Delete item with ID:", id)
    // Implement delete logic here
  }

  const handleSubmitAdd = (data: Record<string, any>) => {
    console.log("Add leave:", data)
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      setAddDialogOpen(false)
    }, 1000)
  }

  const handleSubmitEdit = (data: Record<string, any>) => {
    console.log("Edit leave:", data)
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      setEditDialogOpen(false)
    }, 1000)
  }

  const handleApprove = (id: string) => {
    console.log("Approve leave with ID:", id)
    // Implement approve logic here
  }

  const handleReject = (id: string) => {
    console.log("Reject leave with ID:", id)
    // Implement reject logic here
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Manage Leaves</h1>
      </div>

      <EnhancedDataTable
        title="Leave Management"
        description="View and manage employee leave requests and balances"
        columns={columns}
        data={leaveData}
        filterOptions={filterOptions}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        isLoading={isLoading}
      />

      {/* Add Leave Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add New Leave</DialogTitle>
          </DialogHeader>
          <EnhancedForm
            fields={formFields}
            onSubmit={handleSubmitAdd}
            onCancel={() => setAddDialogOpen(false)}
            isSubmitting={isLoading}
            submitLabel="Save Leave"
          />
        </DialogContent>
      </Dialog>

      {/* Edit Leave Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Leave</DialogTitle>
          </DialogHeader>
          <EnhancedForm
            fields={formFields}
            onSubmit={handleSubmitEdit}
            onCancel={() => setEditDialogOpen(false)}
            isSubmitting={isLoading}
            submitLabel="Update Leave"
            initialValues={selectedItem}
          />
        </DialogContent>
      </Dialog>

      {/* View Leave Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Leave Details</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm">Employee</h3>
                  <p>{selectedItem.employeeName}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Department</h3>
                  <p>{selectedItem.department}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Leave Type</h3>
                  <p>{selectedItem.leaveType}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Status</h3>
                  <Badge
                    className={`${
                      selectedItem.status === "approved"
                        ? "bg-green-100 text-green-800"
                        : selectedItem.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                    } capitalize mt-1`}
                  >
                    {selectedItem.status}
                  </Badge>
                </div>
                <div>
                  <h3 className="font-medium text-sm">From Date</h3>
                  <p>{format(new Date(selectedItem.fromDate), "PPP")}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">To Date</h3>
                  <p>{format(new Date(selectedItem.toDate), "PPP")}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Number of Days</h3>
                  <p>{differenceInDays(new Date(selectedItem.toDate), new Date(selectedItem.fromDate)) + 1}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Applied On</h3>
                  <p>{format(new Date(selectedItem.appliedOn), "PPP")}</p>
                </div>
                <div className="col-span-2">
                  <h3 className="font-medium text-sm">Reason</h3>
                  <p>{selectedItem.reason}</p>
                </div>
                {selectedItem.status === "rejected" && selectedItem.rejectionReason && (
                  <div className="col-span-2">
                    <h3 className="font-medium text-sm">Rejection Reason</h3>
                    <p>{selectedItem.rejectionReason}</p>
                  </div>
                )}
              </div>

              {selectedItem.status === "pending" && (
                <DialogFooter className="flex justify-end gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => handleReject(selectedItem.id)}
                    className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <X className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                  <Button onClick={() => handleApprove(selectedItem.id)} className="bg-green-600 hover:bg-green-700">
                    <Check className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                </DialogFooter>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
