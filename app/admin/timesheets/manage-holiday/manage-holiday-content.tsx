"use client"

import { useState } from "react"
import { EnhancedDataTable } from "@/app/admin/components/enhanced-data-table"
import { EnhancedForm, type FormField } from "@/app/admin/components/enhanced-form"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { format, differenceInDays } from "date-fns"

export function ManageHolidayContent() {
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Mock data for demonstration
  const holidayData = [
    {
      id: "1",
      name: "New Year's Day",
      startDate: "2023-01-01",
      endDate: "2023-01-01",
      description: "National holiday to celebrate the new year",
      status: "active",
    },
    {
      id: "2",
      name: "Independence Day",
      startDate: "2023-10-01",
      endDate: "2023-10-01",
      description: "National Independence Day celebration",
      status: "active",
    },
    {
      id: "3",
      name: "Christmas Holiday",
      startDate: "2023-12-25",
      endDate: "2023-12-26",
      description: "Christmas and Boxing Day holidays",
      status: "active",
    },
    {
      id: "4",
      name: "Eid al-Fitr",
      startDate: "2023-04-21",
      endDate: "2023-04-22",
      description: "Islamic holiday celebrating the end of Ramadan",
      status: "active",
    },
    {
      id: "5",
      name: "Democracy Day",
      startDate: "2023-06-12",
      endDate: "2023-06-12",
      description: "National Democracy Day",
      status: "active",
    },
  ]

  const columns = [
    {
      key: "name",
      label: "Holiday Name",
      sortable: true,
    },
    {
      key: "startDate",
      label: "Start Date",
      sortable: true,
      render: (value: string) => format(new Date(value), "PPP"),
    },
    {
      key: "endDate",
      label: "End Date",
      sortable: true,
      render: (value: string) => format(new Date(value), "PPP"),
    },
    {
      key: "days",
      label: "Days",
      sortable: false,
      render: (_: any, row: any) => {
        const days = differenceInDays(new Date(row.endDate), new Date(row.startDate)) + 1
        return days
      },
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
  ]

  const filterOptions = [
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
      label: "Holiday Name",
      type: "text",
      required: true,
      placeholder: "Enter holiday name",
    },
    {
      name: "startDate",
      label: "Start Date",
      type: "date",
      required: true,
    },
    {
      name: "endDate",
      label: "End Date",
      type: "date",
      required: true,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      placeholder: "Enter holiday description",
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

  const handleAdd = () => {
    setAddDialogOpen(true)
  }

  const handleEdit = (id: string) => {
    const item = holidayData.find((item) => item.id === id)
    setSelectedItem(item)
    setEditDialogOpen(true)
  }

  const handleView = (id: string) => {
    const item = holidayData.find((item) => item.id === id)
    setSelectedItem(item)
    setViewDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    console.log("Delete item with ID:", id)
    // Implement delete logic here
  }

  const handleSubmitAdd = (data: Record<string, any>) => {
    console.log("Add holiday:", data)
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      setAddDialogOpen(false)
    }, 1000)
  }

  const handleSubmitEdit = (data: Record<string, any>) => {
    console.log("Edit holiday:", data)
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
        <h1 className="text-3xl font-bold tracking-tight">Manage Holiday</h1>
      </div>

      <EnhancedDataTable
        title="Holiday Management"
        description="Set up company holidays and special days"
        columns={columns}
        data={holidayData}
        filterOptions={filterOptions}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        isLoading={isLoading}
      />

      {/* Add Holiday Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add New Holiday</DialogTitle>
          </DialogHeader>
          <EnhancedForm
            fields={formFields}
            onSubmit={handleSubmitAdd}
            onCancel={() => setAddDialogOpen(false)}
            isSubmitting={isLoading}
            submitLabel="Save Holiday"
          />
        </DialogContent>
      </Dialog>

      {/* Edit Holiday Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Holiday</DialogTitle>
          </DialogHeader>
          <EnhancedForm
            fields={formFields}
            onSubmit={handleSubmitEdit}
            onCancel={() => setEditDialogOpen(false)}
            isSubmitting={isLoading}
            submitLabel="Update Holiday"
            initialValues={selectedItem}
          />
        </DialogContent>
      </Dialog>

      {/* View Holiday Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Holiday Details</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm">Holiday Name</h3>
                  <p>{selectedItem.name}</p>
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
                  <h3 className="font-medium text-sm">Start Date</h3>
                  <p>{format(new Date(selectedItem.startDate), "PPP")}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">End Date</h3>
                  <p>{format(new Date(selectedItem.endDate), "PPP")}</p>
                </div>
                <div>
                  <h3 className="font-medium text-sm">Number of Days</h3>
                  <p>{differenceInDays(new Date(selectedItem.endDate), new Date(selectedItem.startDate)) + 1}</p>
                </div>
                <div className="col-span-2">
                  <h3 className="font-medium text-sm">Description</h3>
                  <p>{selectedItem.description || "No description provided"}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
