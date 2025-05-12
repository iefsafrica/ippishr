"use client"

import { useState } from "react"
import { DataTableWithActions } from "@/app/admin/components/data-table-with-actions"
import { FormDialog, type FormField } from "@/app/admin/components/form-dialog"
import { DetailsDialog, type DetailsField } from "@/app/admin/components/details-dialog"
import { Badge } from "@/components/ui/badge"

// Mock data
const jobPosts = [
  {
    id: 1,
    title: "Senior Software Engineer",
    department: "Engineering",
    positions: 3,
    postedDate: "2023-05-15T00:00:00.000Z",
    closingDate: "2023-06-15T00:00:00.000Z",
    status: "active",
    location: "Lagos, Nigeria",
    jobType: "Full-time",
    experience: "5+ years",
    salary: "₦500,000 - ₦800,000",
    description: "We are looking for a Senior Software Engineer to join our team...",
    requirements: "Bachelor's degree in Computer Science or related field...",
    responsibilities: "Design and develop high-quality software solutions...",
  },
  {
    id: 2,
    title: "HR Manager",
    department: "Human Resources",
    positions: 1,
    postedDate: "2023-05-10T00:00:00.000Z",
    closingDate: "2023-06-10T00:00:00.000Z",
    status: "active",
    location: "Abuja, Nigeria",
    jobType: "Full-time",
    experience: "3+ years",
    salary: "₦400,000 - ₦600,000",
    description: "We are seeking an experienced HR Manager to oversee all HR functions...",
    requirements: "Bachelor's degree in Human Resources or related field...",
    responsibilities: "Develop and implement HR strategies and initiatives...",
  },
  {
    id: 3,
    title: "Financial Analyst",
    department: "Finance",
    positions: 2,
    postedDate: "2023-05-05T00:00:00.000Z",
    closingDate: "2023-05-25T00:00:00.000Z",
    status: "closed",
    location: "Lagos, Nigeria",
    jobType: "Full-time",
    experience: "2+ years",
    salary: "₦350,000 - ₦500,000",
    description: "We are looking for a Financial Analyst to join our Finance team...",
    requirements: "Bachelor's degree in Finance, Accounting, or related field...",
    responsibilities: "Perform financial forecasting, reporting, and analysis...",
  },
  {
    id: 4,
    title: "Marketing Specialist",
    department: "Marketing",
    positions: 1,
    postedDate: "2023-05-20T00:00:00.000Z",
    closingDate: "2023-06-20T00:00:00.000Z",
    status: "active",
    location: "Remote",
    jobType: "Contract",
    experience: "2+ years",
    salary: "₦300,000 - ₦450,000",
    description: "We are seeking a Marketing Specialist to help grow our brand...",
    requirements: "Bachelor's degree in Marketing or related field...",
    responsibilities: "Develop and implement marketing strategies...",
  },
  {
    id: 5,
    title: "Customer Support Representative",
    department: "Customer Service",
    positions: 5,
    postedDate: "2023-05-18T00:00:00.000Z",
    closingDate: "2023-06-18T00:00:00.000Z",
    status: "active",
    location: "Port Harcourt, Nigeria",
    jobType: "Full-time",
    experience: "1+ years",
    salary: "₦200,000 - ₦300,000",
    description: "We are looking for Customer Support Representatives to join our team...",
    requirements: "High school diploma or equivalent...",
    responsibilities: "Respond to customer inquiries via phone, email, and chat...",
  },
]

// Form fields for adding/editing job posts
const jobPostFields: FormField[] = [
  {
    name: "title",
    label: "Job Title",
    type: "text",
    placeholder: "Enter job title",
    required: true,
    width: "full",
  },
  {
    name: "department",
    label: "Department",
    type: "select",
    options: [
      { label: "Engineering", value: "Engineering" },
      { label: "Human Resources", value: "Human Resources" },
      { label: "Finance", value: "Finance" },
      { label: "Marketing", value: "Marketing" },
      { label: "Customer Service", value: "Customer Service" },
      { label: "Operations", value: "Operations" },
      { label: "Sales", value: "Sales" },
    ],
    required: true,
    width: "half",
  },
  {
    name: "positions",
    label: "Number of Positions",
    type: "number",
    required: true,
    width: "half",
  },
  {
    name: "postedDate",
    label: "Posted Date",
    type: "date",
    required: true,
    width: "half",
  },
  {
    name: "closingDate",
    label: "Closing Date",
    type: "date",
    required: true,
    width: "half",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Active", value: "active" },
      { label: "Closed", value: "closed" },
      { label: "Draft", value: "draft" },
    ],
    required: true,
    width: "half",
  },
  {
    name: "location",
    label: "Location",
    type: "text",
    placeholder: "Enter job location",
    required: true,
    width: "half",
  },
  {
    name: "jobType",
    label: "Job Type",
    type: "select",
    options: [
      { label: "Full-time", value: "Full-time" },
      { label: "Part-time", value: "Part-time" },
      { label: "Contract", value: "Contract" },
      { label: "Internship", value: "Internship" },
    ],
    required: true,
    width: "half",
  },
  {
    name: "experience",
    label: "Experience",
    type: "text",
    placeholder: "e.g. 2+ years",
    required: true,
    width: "half",
  },
  {
    name: "salary",
    label: "Salary Range",
    type: "text",
    placeholder: "e.g. ₦300,000 - ₦500,000",
    required: true,
    width: "full",
  },
  {
    name: "description",
    label: "Job Description",
    type: "textarea",
    placeholder: "Enter job description",
    required: true,
    width: "full",
  },
  {
    name: "requirements",
    label: "Requirements",
    type: "textarea",
    placeholder: "Enter job requirements",
    required: true,
    width: "full",
  },
  {
    name: "responsibilities",
    label: "Responsibilities",
    type: "textarea",
    placeholder: "Enter job responsibilities",
    required: true,
    width: "full",
  },
]

// Details fields for viewing job posts
const jobPostDetailsFields: DetailsField[] = [
  { label: "Job Title", key: "title" },
  { label: "Department", key: "department" },
  { label: "Number of Positions", key: "positions" },
  { label: "Posted Date", key: "postedDate", type: "date" },
  { label: "Closing Date", key: "closingDate", type: "date" },
  {
    label: "Status",
    key: "status",
    type: "status",
    statusMap: {
      active: { label: "Active", variant: "default" },
      closed: { label: "Closed", variant: "secondary" },
      draft: { label: "Draft", variant: "outline" },
    },
  },
  { label: "Location", key: "location" },
  { label: "Job Type", key: "jobType" },
  { label: "Experience", key: "experience" },
  { label: "Salary Range", key: "salary" },
  { label: "Job Description", key: "description" },
  { label: "Requirements", key: "requirements" },
  { label: "Responsibilities", key: "responsibilities" },
]

export function JobPostContent() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedJob, setSelectedJob] = useState<any>(null)

  const handleAdd = async (data: Record<string, any>) => {
    console.log("Adding job post:", data)
    // Here you would typically make an API call to add the job post
    // For this mockup, we're just logging the data
  }

  const handleEdit = async (data: Record<string, any>) => {
    console.log("Editing job post:", data)
    // Here you would typically make an API call to update the job post
    // For this mockup, we're just logging the data
  }

  const handleDelete = (job: any) => {
    console.log("Deleting job post:", job)
    // Here you would typically make an API call to delete the job post
    // For this mockup, we're just logging the data
  }

  const handleView = (job: any) => {
    setSelectedJob(job)
    setIsViewDialogOpen(true)
  }

  const handleEditClick = (job: any) => {
    setSelectedJob(job)
    setIsEditDialogOpen(true)
  }

  const handleExportCSV = () => {
    console.log("Exporting to CSV")
    // Here you would typically generate and download a CSV file
    // For this mockup, we're just logging the action
  }

  const handleExportPDF = () => {
    console.log("Exporting to PDF")
    // Here you would typically generate and download a PDF file
    // For this mockup, we're just logging the action
  }

  const handlePrint = () => {
    console.log("Printing")
    // Here you would typically open the print dialog
    // For this mockup, we're just logging the action
  }

  return (
    <div className="space-y-6">
      <DataTableWithActions
        title="Job Posts"
        description="Manage job postings for recruitment"
        data={jobPosts}
        columns={[
          { key: "title", title: "Job Title", sortable: true },
          { key: "department", title: "Department", sortable: true },
          { key: "positions", title: "Positions", sortable: true },
          {
            key: "postedDate",
            title: "Posted Date",
            sortable: true,
            render: (row) => new Date(row.postedDate).toLocaleDateString(),
          },
          {
            key: "closingDate",
            title: "Closing Date",
            sortable: true,
            render: (row) => new Date(row.closingDate).toLocaleDateString(),
          },
          {
            key: "status",
            title: "Status",
            sortable: true,
            render: (row) => (
              <Badge variant={row.status === "active" ? "default" : row.status === "closed" ? "secondary" : "outline"}>
                {row.status === "active" ? "Active" : row.status === "closed" ? "Closed" : "Draft"}
              </Badge>
            ),
          },
          { key: "location", title: "Location", sortable: true },
          { key: "jobType", title: "Job Type", sortable: true },
        ]}
        actions={{
          view: true,
          edit: true,
          delete: true,
        }}
        onAdd={() => setIsAddDialogOpen(true)}
        onEdit={handleEditClick}
        onDelete={handleDelete}
        onView={handleView}
        onExportCSV={handleExportCSV}
        onExportPDF={handleExportPDF}
        onPrint={handlePrint}
        filterOptions={[
          {
            key: "department",
            label: "Department",
            options: [
              { label: "Engineering", value: "Engineering" },
              { label: "Human Resources", value: "Human Resources" },
              { label: "Finance", value: "Finance" },
              { label: "Marketing", value: "Marketing" },
              { label: "Customer Service", value: "Customer Service" },
            ],
          },
          {
            key: "status",
            label: "Status",
            options: [
              { label: "Active", value: "active" },
              { label: "Closed", value: "closed" },
              { label: "Draft", value: "draft" },
            ],
          },
          {
            key: "jobType",
            label: "Job Type",
            options: [
              { label: "Full-time", value: "Full-time" },
              { label: "Part-time", value: "Part-time" },
              { label: "Contract", value: "Contract" },
              { label: "Internship", value: "Internship" },
            ],
          },
        ]}
        searchPlaceholder="Search job posts..."
      />

      {/* Add Job Post Dialog */}
      <FormDialog
        title="Add Job Post"
        fields={jobPostFields}
        onSubmit={handleAdd}
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />

      {/* Edit Job Post Dialog */}
      {selectedJob && (
        <FormDialog
          title="Edit Job Post"
          fields={jobPostFields}
          onSubmit={handleEdit}
          initialValues={selectedJob}
          isOpen={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
        />
      )}

      {/* View Job Post Dialog */}
      {selectedJob && (
        <DetailsDialog
          title="Job Post Details"
          data={selectedJob}
          fields={jobPostDetailsFields}
          isOpen={isViewDialogOpen}
          onOpenChange={setIsViewDialogOpen}
          actions={{
            edit: true,
            delete: true,
            print: true,
            download: true,
          }}
          onEdit={() => {
            setIsViewDialogOpen(false)
            setIsEditDialogOpen(true)
          }}
          onDelete={() => {
            setIsViewDialogOpen(false)
            handleDelete(selectedJob)
          }}
          onPrint={handlePrint}
          onDownload={() => console.log("Downloading job post details")}
        />
      )}
    </div>
  )
}
