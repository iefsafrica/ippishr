"use client"

import { useState } from "react"
import {
  Search,
  Plus,
  FileSpreadsheet,
  FileText,
  Printer,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

// Mock data for tickets
const mockTickets = [
  {
    id: "TKT-001",
    subject: "Login issues with admin portal",
    requester: "John Doe",
    assignee: "Sarah Tech",
    department: "IT Support",
    priority: "High",
    status: "Open",
    created: "2023-05-10T10:30:00",
    updated: "2023-05-11T14:20:00",
  },
  {
    id: "TKT-002",
    subject: "Need access to payroll system",
    requester: "Jane Smith",
    assignee: "Mike Admin",
    department: "HR",
    priority: "Medium",
    status: "In Progress",
    created: "2023-05-09T08:15:00",
    updated: "2023-05-11T09:45:00",
  },
  {
    id: "TKT-003",
    subject: "Employee data not showing correctly",
    requester: "Robert Johnson",
    assignee: "Sarah Tech",
    department: "Data Management",
    priority: "Critical",
    status: "Open",
    created: "2023-05-11T07:30:00",
    updated: "2023-05-11T07:30:00",
  },
  {
    id: "TKT-004",
    subject: "Request for new equipment",
    requester: "Emily Davis",
    assignee: "Unassigned",
    department: "Facilities",
    priority: "Low",
    status: "Closed",
    created: "2023-05-05T11:20:00",
    updated: "2023-05-10T16:45:00",
  },
  {
    id: "TKT-005",
    subject: "Reporting dashboard not loading",
    requester: "Michael Wilson",
    assignee: "Sarah Tech",
    department: "IT Support",
    priority: "High",
    status: "In Progress",
    created: "2023-05-08T14:10:00",
    updated: "2023-05-11T10:30:00",
  },
]

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case "Open":
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
          <Clock className="mr-1 h-3 w-3" /> {status}
        </Badge>
      )
    case "In Progress":
      return (
        <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">
          <AlertCircle className="mr-1 h-3 w-3" /> {status}
        </Badge>
      )
    case "Closed":
      return (
        <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
          <CheckCircle className="mr-1 h-3 w-3" /> {status}
        </Badge>
      )
    case "Cancelled":
      return (
        <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
          <XCircle className="mr-1 h-3 w-3" /> {status}
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

// Priority badge component
const PriorityBadge = ({ priority }: { priority: string }) => {
  switch (priority) {
    case "Low":
      return (
        <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
          {priority}
        </Badge>
      )
    case "Medium":
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
          {priority}
        </Badge>
      )
    case "High":
      return (
        <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">
          {priority}
        </Badge>
      )
    case "Critical":
      return (
        <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
          {priority}
        </Badge>
      )
    default:
      return <Badge variant="outline">{priority}</Badge>
  }
}

export default function AllTicketsContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [priorityFilter, setPriorityFilter] = useState("All")
  const [departmentFilter, setDepartmentFilter] = useState("All")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<any>(null)

  // Filter tickets based on search term and filters
  const filteredTickets = mockTickets.filter((ticket) => {
    const matchesSearch =
      ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.requester.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.assignee.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "All" || ticket.status === statusFilter
    const matchesPriority = priorityFilter === "All" || ticket.priority === priorityFilter
    const matchesDepartment = departmentFilter === "All" || ticket.department === departmentFilter

    return matchesSearch && matchesStatus && matchesPriority && matchesDepartment
  })

  const handleViewTicket = (ticket: any) => {
    setSelectedTicket(ticket)
    setIsViewDialogOpen(true)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">All Support Tickets</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Add New Ticket
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Support Ticket</DialogTitle>
              <DialogDescription>Fill in the details to create a new support ticket.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" placeholder="Enter ticket subject" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="it-support">IT Support</SelectItem>
                        <SelectItem value="hr">HR</SelectItem>
                        <SelectItem value="data-management">Data Management</SelectItem>
                        <SelectItem value="facilities">Facilities</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Describe the issue in detail" rows={5} />
                </div>
                <div>
                  <Label htmlFor="attachments">Attachments (Optional)</Label>
                  <Input id="attachments" type="file" multiple />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setIsAddDialogOpen(false)}>Create Ticket</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Actions */}
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <div className="flex flex-wrap gap-2">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search tickets..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="Open">Open</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Priority</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Critical">Critical</SelectItem>
            </SelectContent>
          </Select>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Departments</SelectItem>
              <SelectItem value="IT Support">IT Support</SelectItem>
              <SelectItem value="HR">HR</SelectItem>
              <SelectItem value="Data Management">Data Management</SelectItem>
              <SelectItem value="Facilities">Facilities</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm">
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Export CSV
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="mr-2 h-4 w-4" /> Export PDF
          </Button>
          <Button variant="outline" size="sm">
            <Printer className="mr-2 h-4 w-4" /> Print
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" /> More Filters
          </Button>
        </div>
      </div>

      {/* Tickets Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket ID</TableHead>
                <TableHead className="w-[300px]">Subject</TableHead>
                <TableHead>Requester</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                    No tickets found matching your filters
                  </TableCell>
                </TableRow>
              ) : (
                filteredTickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-medium">{ticket.id}</TableCell>
                    <TableCell>{ticket.subject}</TableCell>
                    <TableCell>{ticket.requester}</TableCell>
                    <TableCell>{ticket.assignee}</TableCell>
                    <TableCell>{ticket.department}</TableCell>
                    <TableCell>
                      <PriorityBadge priority={ticket.priority} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ticket.status} />
                    </TableCell>
                    <TableCell>{formatDate(ticket.created)}</TableCell>
                    <TableCell>{formatDate(ticket.updated)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleViewTicket(ticket)}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" /> Edit Ticket
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete Ticket
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Ticket Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          {selectedTicket && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <span>Ticket {selectedTicket.id}</span>
                  <StatusBadge status={selectedTicket.status} />
                </DialogTitle>
                <DialogDescription className="text-lg font-medium text-black">
                  {selectedTicket.subject}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Requester</h4>
                    <p>{selectedTicket.requester}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Assignee</h4>
                    <p>{selectedTicket.assignee}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Department</h4>
                    <p>{selectedTicket.department}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Priority</h4>
                    <PriorityBadge priority={selectedTicket.priority} />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Created</h4>
                    <p>{formatDate(selectedTicket.created)}</p>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Description</h4>
                  <p className="mt-1">
                    This is a sample description for ticket {selectedTicket.id}. The user is experiencing issues with
                    the described functionality. Additional details would be provided here in a real ticket.
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Attachments</h4>
                  <div className="flex gap-2 mt-1">
                    <Button variant="outline" size="sm">
                      screenshot.png
                    </Button>
                    <Button variant="outline" size="sm">
                      error-log.txt
                    </Button>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Activity</h4>
                  <div className="space-y-3 mt-2">
                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="flex justify-between">
                        <span className="font-medium">Sarah Tech</span>
                        <span className="text-sm text-gray-500">{formatDate(selectedTicket.updated)}</span>
                      </div>
                      <p className="text-sm mt-1">Assigned ticket to myself and started investigation.</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="flex justify-between">
                        <span className="font-medium">System</span>
                        <span className="text-sm text-gray-500">{formatDate(selectedTicket.created)}</span>
                      </div>
                      <p className="text-sm mt-1">Ticket created by {selectedTicket.requester}.</p>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter className="flex justify-between sm:justify-between">
                <div>
                  <Button variant="outline" size="sm" className="mr-2">
                    <FileText className="mr-2 h-4 w-4" /> Export PDF
                  </Button>
                  <Button variant="outline" size="sm">
                    <Printer className="mr-2 h-4 w-4" /> Print
                  </Button>
                </div>
                <div>
                  <Button variant="outline" onClick={() => setIsViewDialogOpen(false)} className="mr-2">
                    Close
                  </Button>
                  <Button>Update Status</Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
