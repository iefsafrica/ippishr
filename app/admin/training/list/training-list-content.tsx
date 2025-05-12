"use client"

import { useState } from "react"
import { DataTableWithActions } from "@/app/admin/components/data-table-with-actions"
import type { FormField } from "@/app/admin/components/form-dialog"
import type { DetailsField } from "@/app/admin/components/details-dialog"
import { Badge } from "@/components/ui/badge"
import { Calendar, Users } from "lucide-react"

// Mock data
const trainings = [
  {
    id: 1,
    title: "Leadership Development Program",
    type: "Professional Development",
    trainer: "Dr. Adebayo Johnson",
    startDate: "2023-06-01T00:00:00.000Z",
    endDate: "2023-06-05T00:00:00.000Z",
    cost: 250000,
    status: "completed",
    location: "Lagos Training Center",
    participants: 15,
    description: "A comprehensive leadership development program designed for middle managers...",
    objectives: "Develop leadership skills, improve decision-making abilities, enhance team management...",
    materials: "Leadership handbook, case studies, presentation slides",
    feedback: 4.8,
  },
  {
    id: 2,
    title: "Advanced Excel for Data Analysis",
    type: "Technical Skills",
    trainer: "Mrs. Funmi Adeyemi",
    startDate: "2023-06-15T00:00:00.000Z",
    endDate: "2023-06-16T00:00:00.000Z",
    cost: 120000,
    status: "upcoming",
    location: "Virtual",
    participants: 25,
    description: "Master advanced Excel functions and data analysis techniques...",
    objectives: "Learn advanced Excel functions, develop data analysis skills, create dynamic dashboards...",
    materials: "Excel workbooks, practice datasets, reference guide",
    feedback: null,
  },
  {
    id: 3,
    title: "Customer Service Excellence",
    type: "Soft Skills",
    trainer: "Mr. Emmanuel Okafor",
    startDate: "2023-05-20T00:00:00.000Z",
    endDate: "2023-05-21T00:00:00.000Z",
    cost: 100000,
    status: "completed",
    location: "Abuja Office",
    participants: 30,
    description: "Enhance customer service skills to deliver exceptional experiences...",
    objectives: "Improve communication skills, develop problem-solving abilities, enhance customer satisfaction...",
    materials: "Customer service handbook, role-play scenarios, assessment tools",
    feedback: 4.5,
  },
  {
    id: 4,
    title: "Cybersecurity Fundamentals",
    type: "Technical Skills",
    trainer: "Mr. Taiwo Adesina",
    startDate: "2023-07-10T00:00:00.000Z",
    endDate: "2023-07-12T00:00:00.000Z",
    cost: 180000,
    status: "upcoming",
    location: "Lagos Training Center",
    participants: 20,
    description: "Learn essential cybersecurity concepts and best practices...",
    objectives: "Understand cybersecurity threats, implement security measures, develop incident response plans...",
    materials: "Security handbook, practice labs, assessment tools",
    feedback: null,
  },
  {
    id: 5,
    title: "Project Management Essentials",
    type: "Professional Development",
    trainer: "Mrs. Ngozi Eze",
    startDate: "2023-05-10T00:00:00.000Z",
    endDate: "2023-05-12T00:00:00.000Z",
    cost: 150000,
    status: "completed",
    location: "Port Harcourt Office",
    participants: 18,
    description: "Master the fundamentals of project management...",
    objectives: "Learn project planning techniques, develop risk management skills, enhance team coordination...",
    materials: "Project management handbook, case studies, templates",
    feedback: 4.2,
  },
]

// Form fields for adding/editing trainings
const trainingFields: FormField[] = [
  {
    name: "title",
    label: "Training Title",
    type: "text",
    placeholder: "Enter training title",
    required: true,
    width: "full",
  },
  {
    name: "type",
    label: "Training Type",
    type: "select",
    options: [
      { label: "Professional Development", value: "Professional Development" },
      { label: "Technical Skills", value: "Technical Skills" },
      { label: "Soft Skills", value: "Soft Skills" },
      { label: "Compliance", value: "Compliance" },
      { label: "Onboarding", value: "Onboarding" },
    ],
    required: true,
    width: "half",
  },
  {
    name: "trainer",
    label: "Trainer",
    type: "text",
    placeholder: "Enter trainer name",
    required: true,
    width: "half",
  },
  {
    name: "startDate",
    label: "Start Date",
    type: "date",
    required: true,
    width: "half",
  },
  {
    name: "endDate",
    label: "End Date",
    type: "date",
    required: true,
    width: "half",
  },
  {
    name: "cost",
    label: "Cost (₦)",
    type: "number",
    required: true,
    width: "half",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Upcoming", value: "upcoming" },
      { label: "In Progress", value: "in-progress" },
      { label: "Completed", value: "completed" },
      { label: "Cancelled", value: "cancelled" },
    ],
    required: true,
    width: "half",
  },
  {
    name: "location",
    label: "Location",
    type: "text",
    placeholder: "Enter training location",
    required: true,
    width: "half",
  },
  {
    name: "participants",
    label: "Number of Participants",
    type: "number",
    required: true,
    width: "half",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Enter training description",
    required: true,
    width: "full",
  },
  {
    name: "objectives",
    label: "Objectives",
    type: "textarea",
    placeholder: "Enter training objectives",
    required: true,
    width: "full",
  },
  {
    name: "materials",
    label: "Training Materials",
    type: "textarea",
    placeholder: "Enter training materials",
    required: true,
    width: "full",
  },
]

// Details fields for viewing trainings
const trainingDetailsFields: DetailsField[] = [
  { label: "Training Title", key: "title" },
  { label: "Training Type", key: "type" },
  { label: "Trainer", key: "trainer" },
  { label: "Start Date", key: "startDate", type: "date" },
  { label: "End Date", key: "endDate", type: "date" },
  {
    label: "Cost",
    key: "cost",
    render: (value) => `₦${value.toLocaleString()}`,
  },
  {
    label: "Status",
    key: "status",
    type: "status",
    statusMap: {
      upcoming: { label: "Upcoming", variant: "default" },
      "in-progress": { label: "In Progress", variant: "default" },
      completed: { label: "Completed", variant: "secondary" },
      cancelled: { label: "Cancelled", variant: "destructive" },
    },
  },
  { label: "Location", key: "location" },
  { label: "Number of Participants", key: "participants" },
  { label: "Description", key: "description" },
  { label: "Objectives", key: "objectives" },
  { label: "Training Materials", key: "materials" },
  {
    label: "Feedback Rating",
    key: "feedback",
    render: (value) => (value ? `${value}/5` : "Not yet rated"),
  },
]

export function TrainingListContent() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedTraining, setSelectedTraining] = useState<any>(null)

  const handleAdd = async (data: Record<string, any>) => {
    console.log("Adding training:", data)
    // Here you would typically make an API call to add the training
  }

  const handleEdit = async (data: Record<string, any>) => {
    console.log("Editing training:", data)
    // Here you would typically make an API call to update the training
  }

  const handleDelete = (training: any) => {
    console.log("Deleting training:", training)
    // Here you would typically make an API call to delete the training
  }

  const handleView = (training: any) => {
    setSelectedTraining(training)
    setIsViewDialogOpen(true)
  }

  const handleEditClick = (training: any) => {
    setSelectedTraining(training)
    setIsEditDialogOpen(true)
  }

  const handleExportCSV = () => {
    console.log("Exporting to CSV")
    // Here you would typically generate and download a CSV file
  }

  const handleExportPDF = () => {
    console.log("Exporting to PDF")
    // Here you would typically generate and download a PDF file
  }

  const handlePrint = () => {
    console.log("Printing")
    // Here you would typically open the print dialog
  }

  return (
    <div className="space-y-6">
      <DataTableWithActions
        title="Training Programs"
        description="Manage employee training programs"
        data={trainings}
        columns={[
          { key: "title", title: "Training Title", sortable: true },
          { key: "type", title: "Type", sortable: true },
          { key: "trainer", title: "Trainer", sortable: true },
          {
            key: "startDate",
            title: "Start Date",
            sortable: true,
            render: (row) => (
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                {new Date(row.startDate).toLocaleDateString()}
              </div>
            ),
          },
          {
            key: "endDate",
            title: "End Date",
            sortable: true,
            render: (row) => (
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                {new Date(row.endDate).toLocaleDateString()}
              </div>
            ),
          },
          {
            key: "participants",
            title: "Participants",
            sortable: true,
            render: (row) => (
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                {row.participants}
              </div>
            ),
          },
          {
            key: "status",
            title: "Status",
            sortable: true,
            render: (row) => (
              <Badge
                variant={
                  row.status === "upcoming"
                    ? "default"
                    : row.status === "in-progress"
                      ? "default"
                      : row.status === "completed"
                        ? "secondary"
                        : "destructive"
                }
              >
                {row.status === "upcoming"
                  ? "Upcoming"
                  : row.status === "in-progress"
                    ? "In Progress"
                    : row.status === "completed"
                      ? "Completed"
                      : "Cancelled"}
              </Badge>
            ),
          },
        ]}
        actions={{
          add: {
            label: "Add Training",
            onClick: () => setIsAddDialogOpen(true),
          },
          view: {
            onClick: handleView,
          },
          edit: {
            onClick: handleEditClick,
          },
          delete: {
            onClick: handleDelete,
            confirmMessage: "Are you sure you want to delete this training?",
          },
          export: {
            csv: {
              onClick: handleExportCSV,
            },
            pdf: {
              onClick: handleExportPDF,
            },
          },
          print: {
            onClick: handlePrint,
          },
        }}
        searchPlaceholder="Search trainings..."
        formDialog={{
          title: "Add Training",
          isOpen: isAddDialogOpen,
          onClose: () => setIsAddDialogOpen(false),
          onSubmit: handleAdd,
          fields: trainingFields,
        }}
        editDialog={{
          title: "Edit Training",
          isOpen: isEditDialogOpen,
          onClose: () => setIsEditDialogOpen(false),
          onSubmit: handleEdit,
          fields: trainingFields,
          initialData: selectedTraining,
        }}
        viewDialog={{
          title: "Training Details",
          isOpen: isViewDialogOpen,
          onClose: () => setIsViewDialogOpen(false),
          fields: trainingDetailsFields,
          data: selectedTraining,
        }}
        filters={[
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { label: "All", value: "" },
              { label: "Upcoming", value: "upcoming" },
              { label: "In Progress", value: "in-progress" },
              { label: "Completed", value: "completed" },
              { label: "Cancelled", value: "cancelled" },
            ],
          },
          {
            name: "type",
            label: "Type",
            type: "select",
            options: [
              { label: "All", value: "" },
              { label: "Professional Development", value: "Professional Development" },
              { label: "Technical Skills", value: "Technical Skills" },
              { label: "Soft Skills", value: "Soft Skills" },
              { label: "Compliance", value: "Compliance" },
              { label: "Onboarding", value: "Onboarding" },
            ],
          },
        ]}
      />
    </div>
  )
}
