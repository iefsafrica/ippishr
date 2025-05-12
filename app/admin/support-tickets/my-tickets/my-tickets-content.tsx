"use client"

import { useState } from "react"
import {
  Search,
  Plus,
  FileSpreadsheet,
  FileText,
  Printer,
  MoreHorizontal,
  Eye,
  Edit,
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock data for tickets
const mockMyTickets = [
  {
    id: "TKT-001",
    subject: "Login issues with admin portal",
    requester: "John Doe",
    assignee: "Sarah Tech (You)",
    department: "IT Support",
    priority: "High",
    status: "Open",
    created: "2023-05-10T10:30:00",
    updated: "2023-05-11T14:20:00",
    role: "assignee",
  },
  {
    id: "TKT-003",
    subject: "Employee data not showing correctly",
    requester: "Robert Johnson",
    assignee: "Sarah Tech (You)",
    department: "Data Management",
    priority: "Critical",
    status: "Open",
    created: "2023-05-11T07:30:00",
    updated: "2023-05-11T07:30:00",
    role: "assignee",
  },
  {
    id: "TKT-005",
    subject: "Reporting dashboard not loading",
    requester: "Michael Wilson",
    assignee: "Sarah Tech (You)",
    department: "IT Support",
    priority: "High",
    status: "In Progress",
    created: "2023-05-08T14:10:00",
    updated: "2023-05-11T10:30:00",
    role: "assignee",
  },
  {
    id: "TKT-007",
    subject: "Need help with data export",
    requester: "Sarah Tech (You)",
    assignee: "Mike Admin",
    department: "IT Support",
    priority: "Medium",
    status: "In Progress",
    created: "2023-05-07T09:15:00",
    updated: "2023-05-10T11:20:00",
    role: "requester",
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

export default function MyTicketsContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [priorityFilter, setPriorityFilter] = useState("All")
  const [activeTab, setActiveTab] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<any>(null)

  // Filter tickets based on search term, filters, and active tab
  const filteredTickets = mockMyTickets.filter((ticket) => {
    const matchesSearch =
      ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.requester.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.assignee.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "All" || ticket.status === statusFilter
    const matchesPriority = priorityFilter === "All" || ticket.priority === priorityFilter

    // Filter by role based on active tab
    const matchesRole =
      activeTab === "all" ||
      (activeTab === "assigned" && ticket.role === "assignee") ||
      (activeTab === "created" && ticket.role === "requester")

    return matchesSearch && matchesStatus && matchesPriority && matchesRole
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
        <h1 className="text-2xl font-bold">My Tickets</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Create New Ticket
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

      {/* Tabs */}
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full md:w-[400px] grid-cols-3">
          <TabsTrigger value="all">All Tickets</TabsTrigger>
          <TabsTrigger value="assigned">Assigned to Me</TabsTrigger>
          <TabsTrigger value="created">Created by Me</TabsTrigger>
        </TabsList>
      </Tabs>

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
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    No tickets found matching your filters
                  </TableCell>
                </TableRow>
              ) : (
                filteredTickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-medium">{ticket.id}</TableCell>
                    <TableCell>{ticket.subject}</TableCell>
                    <TableCell>{ticket.role === "assignee" ? "Assigned to me" : "Created by me"}</TableCell>
                    <TableCell>{ticket.department}</TableCell>
                    <TableCell>
                      <PriorityBadge priority={ticket.priority} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ticket.status} />
                    </TableCell>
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
                            <Edit className="mr-2 h-4 w-4" /> Update Status
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" /> Add Comment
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
                  <h4 className="text-sm font-medium text-gray-500">Add Comment</h4>
                  <div className="mt-2">
                    <Textarea placeholder="Add your comment here..." rows={3} />
                    <div className="flex justify-end mt-2">
                      <Button size="sm">Add Comment</Button>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Activity</h4>
                  <div className="space-y-3 mt-2">
                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="flex justify-between">
                        <span className="font-medium">Sarah Tech (You)</span>
                        <span className="text-sm text-gray-500">{formatDate(selectedTicket.updated)}</span>
                      </div>
                      <p className="text-sm mt-1">Started investigation on the reported issue.</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="flex justify-between">
                        <span className="font-medium">System</span>
                        <span className="text-sm text-gray-500">{formatDate(selectedTicket.created)}</span>
                      </div>
                      <p className="text-sm mt-1">
                        Ticket created by {selectedTicket.requester.replace(" (You)", "")}.
                      </p>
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
