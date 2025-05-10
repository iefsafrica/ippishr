"use client"

import { useState } from "react"
import { CoreHRClientWrapper } from "../components/core-hr-client-wrapper"
import { DataTable } from "../components/data-table"
import { FormDialog } from "../components/form-dialog"
import { DetailsDialog } from "../components/details-dialog"
import { Badge } from "@/components/ui/badge"
import { Calendar, Building, User, ArrowRight } from "lucide-react"

// Mock data for transfers
const mockTransfers = [
  {
    id: "1",
    employeeId: "EMP001",
    employeeName: "John Doe",
    fromDepartment: "Finance",
    toDepartment: "Accounting",
    fromLocation: "Lagos HQ",
    toLocation: "Abuja Office",
    transferDate: "2023-11-15",
    effectiveDate: "2023-12-01",
    reason: "Organizational restructuring and need for experienced staff in Abuja office.",
    status: "Approved",
    notes: "Employee has been notified and has accepted the transfer terms.",
  },
  {
    id: "2",
    employeeId: "EMP045",
    employeeName: "Sarah Johnson",
    fromDepartment: "Human Resources",
    toDepartment: "Training & Development",
    fromLocation: "Lagos HQ",
    toLocation: "Lagos HQ",
    transferDate: "2023-10-20",
    effectiveDate: "2023-11-01",
    reason: "Career development and better alignment with employee's skills.",
    status: "Completed",
    notes: "Transfer completed successfully. Employee has started in the new role.",
  },
  {
    id: "3",
    employeeId: "EMP078",
    employeeName: "Michael Chen",
    fromDepartment: "Information Technology",
    toDepartment: "Digital Transformation",
    fromLocation: "Port Harcourt Office",
    toLocation: "Lagos HQ",
    transferDate: "2023-11-05",
    effectiveDate: "2023-12-15",
    reason: "Employee requested transfer to be closer to family.",
    status: "Pending",
    notes: "Awaiting approval from receiving department head.",
  },
  {
    id: "4",
    employeeId: "EMP112",
    employeeName: "Amina Ibrahim",
    fromDepartment: "Customer Service",
    toDepartment: "Sales",
    fromLocation: "Kano Office",
    toLocation: "Kano Office",
    transferDate: "2023-09-10",
    effectiveDate: "2023-10-01",
    reason: "Better utilization of employee's communication skills in sales role.",
    status: "Completed",
    notes: "Employee has successfully transitioned to the new role.",
  },
  {
    id: "5",
    employeeId: "EMP067",
    employeeName: "David Okonkwo",
    fromDepartment: "Sales",
    toDepartment: "Marketing",
    fromLocation: "Enugu Office",
    toLocation: "Lagos HQ",
    transferDate: "2023-11-20",
    effectiveDate: "2024-01-15",
    reason: "Strategic move to strengthen marketing team with sales experience.",
    status: "Rejected",
    notes: "Transfer rejected due to critical staffing needs in current department.",
  },
]

// Transfer form fields
const transferFormFields = [
  {
    name: "employeeId",
    label: "Employee ID",
    type: "text" as const,
    required: true,
  },
  {
    name: "employeeName",
    label: "Employee Name",
    type: "text" as const,
    required: true,
  },
  {
    name: "fromDepartment",
    label: "From Department",
    type: "select" as const,
    required: true,
    options: [
      { value: "Finance", label: "Finance" },
      { value: "Accounting", label: "Accounting" },
      { value: "Human Resources", label: "Human Resources" },
      { value: "Training & Development", label: "Training & Development" },
      { value: "Information Technology", label: "Information Technology" },
      { value: "Digital Transformation", label: "Digital Transformation" },
      { value: "Customer Service", label: "Customer Service" },
      { value: "Sales", label: "Sales" },
      { value: "Marketing", label: "Marketing" },
      { value: "Operations", label: "Operations" },
      { value: "Legal", label: "Legal" },
    ],
  },
  {
    name: "toDepartment",
    label: "To Department",
    type: "select" as const,
    required: true,
    options: [
      { value: "Finance", label: "Finance" },
      { value: "Accounting", label: "Accounting" },
      { value: "Human Resources", label: "Human Resources" },
      { value: "Training & Development", label: "Training & Development" },
      { value: "Information Technology", label: "Information Technology" },
      { value: "Digital Transformation", label: "Digital Transformation" },
      { value: "Customer Service", label: "Customer Service" },
      { value: "Sales", label: "Sales" },
      { value: "Marketing", label: "Marketing" },
      { value: "Operations", label: "Operations" },
      { value: "Legal", label: "Legal" },
    ],
  },
  {
    name: "fromLocation",
    label: "From Location",
    type: "select" as const,
    required: true,
    options: [
      { value: "Lagos HQ", label: "Lagos HQ" },
      { value: "Abuja Office", label: "Abuja Office" },
      { value: "Port Harcourt Office", label: "Port Harcourt Office" },
      { value: "Kano Office", label: "Kano Office" },
      { value: "Enugu Office", label: "Enugu Office" },
    ],
  },
  {
    name: "toLocation",
    label: "To Location",
    type: "select" as const,
    required: true,
    options: [
      { value: "Lagos HQ", label: "Lagos HQ" },
      { value: "Abuja Office", label: "Abuja Office" },
      { value: "Port Harcourt Office", label: "Port Harcourt Office" },
      { value: "Kano Office", label: "Kano Office" },
      { value: "Enugu Office", label: "Enugu Office" },
    ],
  },
  {
    name: "transferDate",
    label: "Transfer Date",
    type: "date" as const,
    required: true,
  },
  {
    name: "effectiveDate",
    label: "Effective Date",
    type: "date" as const,
    required: true,
  },
  {
    name: "reason",
    label: "Reason",
    type: "textarea" as const,
    required: true,
  },
  {
    name: "notes",
    label: "Notes",
    type: "textarea" as const,
    required: false,
  },
  {
    name: "status",
    label: "Status",
    type: "select" as const,
    required: true,
    options: [
      { value: "Pending", label: "Pending" },
      { value: "Approved", label: "Approved" },
      { value: "Rejected", label: "Rejected" },
      { value: "Completed", label: "Completed" },
      { value: "Cancelled", label: "Cancelled" },
    ],
  },
]

// Transfer details fields
const transferDetailsFields = [
  { label: "Employee ID", key: "employeeId" },
  { label: "Employee Name", key: "employeeName" },
  { label: "From Department", key: "fromDepartment" },
  { label: "To Department", key: "toDepartment" },
  { label: "From Location", key: "fromLocation" },
  { label: "To Location", key: "toLocation" },
  { label: "Transfer Date", key: "transferDate", type: "date" },
  { label: "Effective Date", key: "effectiveDate", type: "date" },
  { label: "Reason", key: "reason", type: "longText" },
  { label: "Notes", key: "notes", type: "longText" },
  { label: "Status", key: "status", type: "status" },
]

// Transfer search fields
const transferSearchFields = [
  {
    name: "employeeId",
    label: "Employee ID",
    type: "text" as const,
  },
  {
    name: "employeeName",
    label: "Employee Name",
    type: "text" as const,
  },
  {
    name: "fromDepartment",
    label: "From Department",
    type: "select" as const,
    options: [
      { value: "Finance", label: "Finance" },
      { value: "Accounting", label: "Accounting" },
      { value: "Human Resources", label: "Human Resources" },
      { value: "Training & Development", label: "Training & Development" },
      { value: "Information Technology", label: "Information Technology" },
      { value: "Digital Transformation", label: "Digital Transformation" },
      { value: "Customer Service", label: "Customer Service" },
      { value: "Sales", label: "Sales" },
      { value: "Marketing", label: "Marketing" },
      { value: "Operations", label: "Operations" },
      { value: "Legal", label: "Legal" },
    ],
  },
  {
    name: "toDepartment",
    label: "To Department",
    type: "select" as const,
    options: [
      { value: "Finance", label: "Finance" },
      { value: "Accounting", label: "Accounting" },
      { value: "Human Resources", label: "Human Resources" },
      { value: "Training & Development", label: "Training & Development" },
      { value: "Information Technology", label: "Information Technology" },
      { value: "Digital Transformation", label: "Digital Transformation" },
      { value: "Customer Service", label: "Customer Service" },
      { value: "Sales", label: "Sales" },
      { value: "Marketing", label: "Marketing" },
      { value: "Operations", label: "Operations" },
      { value: "Legal", label: "Legal" },
    ],
  },
  {
    name: "transferDate",
    label: "Transfer Date",
    type: "date" as const,
  },
  {
    name: "effectiveDate",
    label: "Effective Date",
    type: "date" as const,
  },
  {
    name: "status",
    label: "Status",
    type: "select" as const,
    options: [
      { value: "Pending", label: "Pending" },
      { value: "Approved", label: "Approved" },
      { value: "Rejected", label: "Rejected" },
      { value: "Completed", label: "Completed" },
      { value: "Cancelled", label: "Cancelled" },
    ],
  },
]

export function TransferContent() {
  const [transfers, setTransfers] = useState(mockTransfers)
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [currentTransfer, setCurrentTransfer] = useState<any>(null)
  const [isEdit, setIsEdit] = useState(false)

  const handleAddTransfer = () => {
    setCurrentTransfer(null)
    setIsEdit(false)
    setFormDialogOpen(true)
  }

  const handleEditTransfer = (id: string) => {
    const transfer = transfers.find((t) => t.id === id)
    if (transfer) {
      setCurrentTransfer(transfer)
      setIsEdit(true)
      setFormDialogOpen(true)
    }
  }

  const handleViewTransfer = (id: string) => {
    const transfer = transfers.find((t) => t.id === id)
    if (transfer) {
      setCurrentTransfer(transfer)
      setDetailsDialogOpen(true)
    }
  }

  const handleDeleteTransfer = (id: string) => {
    setTransfers(transfers.filter((transfer) => transfer.id !== id))
  }

  const handleSubmitTransfer = (data: Record<string, any>) => {
    if (isEdit && currentTransfer) {
      // Update existing transfer
      setTransfers(
        transfers.map((transfer) => (transfer.id === currentTransfer.id ? { ...transfer, ...data } : transfer)),
      )
    } else {
      // Add new transfer
      const newTransfer = {
        id: `${transfers.length + 1}`,
        ...data,
      }
      setTransfers([...transfers, newTransfer])
    }
  }

  const columns = [
    {
      key: "employeeName",
      label: "Employee",
      sortable: true,
      render: (value: string, row: any) => (
        <div className="flex items-center">
          <User className="mr-2 h-4 w-4 text-gray-500" />
          <div>
            <div>{value}</div>
            <div className="text-xs text-gray-500">{row.employeeId}</div>
          </div>
        </div>
      ),
    },
    {
      key: "fromDepartment",
      label: "Department Transfer",
      sortable: true,
      render: (value: string, row: any) => (
        <div className="flex items-center">
          <Building className="mr-2 h-4 w-4 text-blue-500" />
          <div>
            <div className="flex items-center">
              {value} <ArrowRight className="mx-1 h-3 w-3" /> {row.toDepartment}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "fromLocation",
      label: "Location Transfer",
      sortable: true,
      render: (value: string, row: any) => (
        <div className="flex items-center">
          <Building className="mr-2 h-4 w-4 text-green-500" />
          <div>
            <div className="flex items-center">
              {value} <ArrowRight className="mx-1 h-3 w-3" /> {row.toLocation}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "effectiveDate",
      label: "Effective Date",
      sortable: true,
      render: (value: string) => (
        <div className="flex items-center">
          <Calendar className="mr-2 h-4 w-4 text-gray-500" />
          {new Date(value).toLocaleDateString()}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (value: string) => (
        <Badge
          className={
            value === "Approved"
              ? "bg-green-100 text-green-800"
              : value === "Pending"
                ? "bg-yellow-100 text-yellow-800"
                : value === "Completed"
                  ? "bg-blue-100 text-blue-800"
                  : value === "Rejected" || value === "Cancelled"
                    ? "bg-red-100 text-red-800"
                    : "bg-gray-100 text-gray-800"
          }
        >
          {value}
        </Badge>
      ),
    },
  ]

  return (
    <CoreHRClientWrapper title="Employee Transfers" endpoint="/api/admin/core-hr/transfers">
      <div className="container mx-auto py-6">
        <h1 className="text-2xl font-bold mb-6">Employee Transfers</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <DataTable
            title="Transfer"
            columns={columns}
            data={transfers}
            searchFields={transferSearchFields}
            onAdd={handleAddTransfer}
            onEdit={handleEditTransfer}
            onDelete={handleDeleteTransfer}
            onView={handleViewTransfer}
          />
        </div>

        <FormDialog
          title="Transfer"
          fields={transferFormFields}
          open={formDialogOpen}
          onOpenChange={setFormDialogOpen}
          onSubmit={handleSubmitTransfer}
          initialData={currentTransfer || {}}
          isEdit={isEdit}
        />

        {currentTransfer && (
          <DetailsDialog
            title="Transfer"
            fields={transferDetailsFields}
            data={currentTransfer}
            open={detailsDialogOpen}
            onOpenChange={setDetailsDialogOpen}
            onEdit={() => {
              setDetailsDialogOpen(false)
              setFormDialogOpen(true)
            }}
          />
        )}
      </div>
    </CoreHRClientWrapper>
  )
}
