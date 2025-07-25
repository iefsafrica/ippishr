"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EnhancedDataTable } from "@/app/admin/components/enhanced-data-table"
import { EnhancedForm, type FormField } from "@/app/admin/components/enhanced-form"
import { Download, FileText } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

// Mock data for employees
const employees = [
  { id: "1", name: "John Doe", position: "Software Engineer", department: "Engineering" },
  { id: "2", name: "Jane Smith", position: "HR Manager", department: "Human Resources" },
  { id: "3", name: "Michael Johnson", position: "Financial Analyst", department: "Finance" },
  { id: "4", name: "Emily Davis", position: "Marketing Specialist", department: "Marketing" },
  { id: "5", name: "Robert Wilson", position: "Product Manager", department: "Product" },
]

// Mock data for payment types
const paymentTypes = [
  { id: "1", name: "Salary" },
  { id: "2", name: "Bonus" },
  { id: "3", name: "Commission" },
  { id: "4", name: "Allowance" },
  { id: "5", name: "Reimbursement" },
]

// Mock data for payment methods
const paymentMethods = [
  { id: "1", name: "Bank Transfer" },
  { id: "2", name: "Check" },
  { id: "3", name: "Cash" },
  { id: "4", name: "Mobile Money" },
]

export function NewPaymentContent() {
  const [selectedTab, setSelectedTab] = useState("individual")
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [showEmployeeSelector, setShowEmployeeSelector] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null)
  const [showPaymentForm, setShowPaymentForm] = useState(false)

  // Form fields for individual payment
  const individualPaymentFields: FormField[] = [
    {
      name: "employee",
      label: "Employee",
      type: "text",
      required: true,
      disabled: true,
      defaultValue: selectedEmployee ? `${selectedEmployee.name} (${selectedEmployee.position})` : "",
    },
    {
      name: "paymentType",
      label: "Payment Type",
      type: "select",
      required: true,
      options: paymentTypes.map((type) => ({ value: type.id, label: type.name })),
    },
    {
      name: "paymentDate",
      label: "Payment Date",
      type: "date",
      required: true,
      defaultValue: new Date(),
    },
    {
      name: "paymentMethod",
      label: "Payment Method",
      type: "select",
      required: true,
      options: paymentMethods.map((method) => ({ value: method.id, label: method.name })),
    },
    {
      name: "basicSalary",
      label: "Basic Salary",
      type: "number",
      required: true,
      defaultValue: "0.00",
    },
    {
      name: "houseRentAllowance",
      label: "House Rent Allowance",
      type: "number",
      defaultValue: "0.00",
    },
    {
      name: "medicalAllowance",
      label: "Medical Allowance",
      type: "number",
      defaultValue: "0.00",
    },
    {
      name: "travelAllowance",
      label: "Travel Allowance",
      type: "number",
      defaultValue: "0.00",
    },
    {
      name: "dearnessAllowance",
      label: "Dearness Allowance",
      type: "number",
      defaultValue: "0.00",
    },
    {
      name: "providentFund",
      label: "Provident Fund",
      type: "number",
      defaultValue: "0.00",
    },
    {
      name: "incomeTax",
      label: "Income Tax",
      type: "number",
      defaultValue: "0.00",
    },
    {
      name: "healthInsurance",
      label: "Health Insurance",
      type: "number",
      defaultValue: "0.00",
    },
    {
      name: "loanDeduction",
      label: "Loan Deduction",
      type: "number",
      defaultValue: "0.00",
    },
    {
      name: "comments",
      label: "Comments",
      type: "textarea",
      placeholder: "Add any additional notes or comments",
    },
  ]

  // Form fields for bulk payment
  const bulkPaymentFields: FormField[] = [
    {
      name: "paymentMonth",
      label: "Payment Month",
      type: "date",
      required: true,
      defaultValue: new Date(),
    },
    {
      name: "paymentType",
      label: "Payment Type",
      type: "select",
      required: true,
      options: paymentTypes.map((type) => ({ value: type.id, label: type.name })),
    },
    {
      name: "paymentMethod",
      label: "Payment Method",
      type: "select",
      required: true,
      options: paymentMethods.map((method) => ({ value: method.id, label: method.name })),
    },
    {
      name: "department",
      label: "Department (Optional)",
      type: "select",
      options: [
        { value: "all", label: "All Departments" },
        { value: "engineering", label: "Engineering" },
        { value: "hr", label: "Human Resources" },
        { value: "finance", label: "Finance" },
        { value: "marketing", label: "Marketing" },
        { value: "product", label: "Product" },
      ],
      defaultValue: "all",
    },
    {
      name: "comments",
      label: "Comments",
      type: "textarea",
      placeholder: "Add any additional notes or comments",
    },
  ]

  // Columns for employee selection table
  const employeeColumns = [
    { key: "name", label: "Employee Name", sortable: true },
    { key: "position", label: "Position", sortable: true },
    { key: "department", label: "Department", sortable: true },
    {
      key: "status",
      label: "Status",
      render: () => <Badge className="bg-green-100 text-green-800">Active</Badge>,
    },
  ]

  const handleSelectEmployee = (id: string) => {
    const employee = employees.find((emp) => emp.id === id)
    setSelectedEmployee(employee)
    setShowEmployeeSelector(false)
    setShowPaymentForm(true)
  }

  const handleSubmitIndividualPayment = (data: Record<string, any>) => {
    console.log("Individual payment submitted:", data)
    // Here you would typically send this data to your API
    alert("Payment processed successfully!")
    setShowPaymentForm(false)
    setSelectedEmployee(null)
  }

  const handleSubmitBulkPayment = (data: Record<string, any>) => {
    console.log("Bulk payment submitted:", data)
    // Here you would typically send this data to your API
    alert("Bulk payment processed successfully!")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">New Payment</h2>
          <p className="text-muted-foreground">Create new salary or bonus payments for employees</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-1">
            <Download className="h-4 w-4" />
            Export Template
          </Button>
          <Button variant="outline" className="gap-1">
            <FileText className="h-4 w-4" />
            Import Data
          </Button>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="individual">Individual Payment</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Payment</TabsTrigger>
        </TabsList>
        <TabsContent value="individual" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Individual Employee Payment</CardTitle>
              <CardDescription>Process payment for a single employee. Select an employee to begin.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!selectedEmployee && !showPaymentForm ? (
                <Button onClick={() => setShowEmployeeSelector(true)}>Select Employee</Button>
              ) : showPaymentForm ? (
                <EnhancedForm
                  fields={individualPaymentFields}
                  onSubmit={handleSubmitIndividualPayment}
                  onCancel={() => {
                    setShowPaymentForm(false)
                    setSelectedEmployee(null)
                  }}
                  submitLabel="Process Payment"
                />
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="bulk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Bulk Payment Processing</CardTitle>
              <CardDescription>
                Process payments for multiple employees at once. Select a payment period and type.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EnhancedForm
                fields={bulkPaymentFields}
                onSubmit={handleSubmitBulkPayment}
                submitLabel="Process Bulk Payment"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Employee Selection Dialog */}
      <Dialog open={showEmployeeSelector} onOpenChange={setShowEmployeeSelector}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Select Employee</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <EnhancedDataTable
              title="Employees"
              columns={employeeColumns}
              data={employees}
              onAdd={() => {}}
              onEdit={() => {}}
              onDelete={() => {}}
              onView={(id) => handleSelectEmployee(id)}
              filterOptions={[
                {
                  id: "department",
                  label: "Department",
                  type: "select",
                  options: [
                    { value: "engineering", label: "Engineering" },
                    { value: "hr", label: "Human Resources" },
                    { value: "finance", label: "Finance" },
                    { value: "marketing", label: "Marketing" },
                    { value: "product", label: "Product" },
                  ],
                },
              ]}
            />
          <span>Process now</span>
          </div>

        </DialogContent>
      </Dialog>
    </div>
  )
}
