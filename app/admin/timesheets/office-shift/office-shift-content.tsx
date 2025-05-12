"use client"

import { useState } from "react"
import { EnhancedDataTable } from "@/app/admin/components/enhanced-data-table"
import { EnhancedForm, type FormField } from "@/app/admin/components/enhanced-form"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export function OfficeShiftContent() {
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Mock data for demonstration
  const shiftData = [
    {
      id: "1",
      name: "Morning Shift",
      startTime: "08:00",
      endTime: "16:00",
      lateMarkTime: "08:15",
      department: "All Departments",
      status: "active",
      createdAt: "2023-01-15",
    },
    {
      id: "2",
      name: "Evening Shift",
      startTime: "16:00",
      endTime: "00:00",
      lateMarkTime: "16:15",
      department: "IT",
      status: "active",
      createdAt: "2023-01-15",
    },
    {
      id: "3",
      name: "Night Shift",
      startTime: "00:00",
      endTime: "08:00",
      lateMarkTime: "00:15",
      department: "Operations",
      status: "active",
      createdAt: "2023-01-15",
    },
    {
      id: "4",
      name: "Flexible Hours",
      startTime: "10:00",
      endTime: "18:00",
      lateMarkTime: "10:30",
      department: "Marketing",
      status: "active",
      createdAt: "2023-02-10",
    },
    {
      id: "5",
      name: "Weekend Shift",
      startTime: "09:00",
      endTime: "17:00",
      lateMarkTime: "09:15",
      department: "Customer Support",
      status: "inactive",
      createdAt: "2023-03-05",
    },
  ]

  const columns = [
    {
      key: "name",
      label: "Shift Name",
      sortable: true,
    },
    {
      key: "startTime",
      label: "Start Time",
      sortable: true,
      render: (value: string) => formatTime(value),
    },
    {
      key: "endTime",
      label: "End Time",
      sortable: true,
      render: (value: string) => formatTime(value),
    },
    {
      key: "lateMarkTime",
      label: "Late Mark Time",
      sortable: true,
      render: (value: string) => formatTime(value),
    },
    {
      key: "department",
      label: "Department",
      sortable: true,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (value: string) => {
        return (
          <Badge className={value === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
            {value === "active" ? "Active" : "Inactive"}
          </Badge>
        )
      },
    },
    {
      key: "createdAt",
      label: "Created Date",
      sortable: true,
    },
  ]

  const filterOptions = [
    {
      id: "department",
      label: "Department",
      type: "select" as const,
      options: [
        { value: "All Departments", label: "All Departments" },
        { value: "IT", label: "IT" },
        { value: "HR", label: "HR" },
        { value: "Finance", label: "Finance" },
        { value: "Marketing", label: "Marketing" },
        { value: "Operations", label: "Operations" },
        { value: "Customer Support", label: "Customer Support" },
      ],
    },
    {
      id: "status",
      label: "Status",
      type: "select" as const,
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
  ]

  const formFields: FormField[] = [
    {
      name: "name",
      label: "Shift Name",
      type: "text",
      required: true,
      placeholder: "Enter shift name",
    },
    {
      name: "startTime",
      label: "Start Time",
      type: "text",
      required: true,
      placeholder: "HH:MM",
    },
    {
      name: "endTime",
      label: "End Time",
      type: "text",
      required: true,
      placeholder: "HH:MM",
    },
    {
      name: "lateMarkTime",
      label: "Late Mark Time",
      type: "text",
      required: true,
      placeholder: "HH:MM",
      description: "Time after which an employee is marked as late",
    },
    {
      name: "department",
      label: "Department",
      type: "select",
      required: true,
      options: [
        { value: "All Departments", label: "All Departments" },
        { value: "IT", label: "IT" },
        { value: "HR", label: "HR" },
        { value: "Finance", label: "Finance" },
        { value: "Marketing", label: "Marketing" },
        { value: "Operations", label: "Operations" },
        { value: "Customer Support", label: "Customer Support" },
      ],
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
  ]

  const formatTime = (time: string) => {
    if (!time) return "--"

    const [hours, minutes] = time.split(":")
    const hoursNum = Number.parseInt(hours, 10)
    const period = hoursNum >= 12 ? "PM" : "AM"
    const hours12 = hoursNum % 12 || 12

    return `${hours12}:${minutes} ${period}`
  }

  const handleAdd = () => {
    setAddDialogOpen(true)
  }

  const handleEdit = (id: string) => {
    const item = shiftData.find((item) => item.id === id)
    setSelectedItem(item)
    setEditDialogOpen(true)
  }

  const handleView = (id: string) => {
    const item = shiftData.find((item) => item.id === id)
    setSelectedItem(item)
    setViewDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    console.log("Delete item with ID:", id)
    // Implement delete logic here
  }

  const handleSubmitAdd = (data: Record<string, any>) => {
    console.log("Add shift:", data)
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      setAddDialogOpen(false)
    }, 1000)
  }

  const handleSubmitEdit = (data: Record<string, any>) => {
    console.log("Edit shift:", data)
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      setEditDialogOpen(false)
    }, 1000)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Office Shift</h1>
      </div>

      <EnhancedDataTable
        title="Shift Management"
        description="Configure and assign office shifts"
        columns={columns}
        data={shiftData}
        filterOptions={filterOptions}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        isLoading={isLoading}
      />

      {/* Add Shift Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add New Shift</DialogTitle>
          </DialogHeader>
          <EnhancedForm
            fields={formFields}
            onSubmit={handleSubmitAdd}
            onCancel={() => setAddDialogOpen(false)}
            isSubmitting={isLoading}
            submitLabel="Save Shift"
          />
        </DialogContent>
      </Dialog>

      {/* Edit Shift Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Shift</DialogTitle>
          </DialogHeader>
          <EnhancedForm
            fields={formFields}
            onSubmit={handleSubmitEdit}
            onCancel={() => setEditDialogOpen(false)}
            isSubmitting={isLoading}
            submitLabel="Update Shift"
            initialValues={selectedItem}
          />
        </DialogContent>
      </Dialog>

      {/* View Shift Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Shift Details</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm">Shift Name</h3>
                  <p>{selectedItem.name}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Department</h3>
                  <p>{selectedItem.department}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Start Time</h3>
                  <p>{formatTime(selectedItem.startTime)}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">End Time</h3>
                  <p>{formatTime(selectedItem.endTime)}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Late Mark Time</h3>
                  <p>{formatTime(selectedItem.lateMarkTime)}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Status</h3>
                  <Badge
                    className={`${
                      selectedItem.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                    } mt-1`}
                  >
                    {selectedItem.status === "active" ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Created Date</h3>
                  <p>{selectedItem.createdAt}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
