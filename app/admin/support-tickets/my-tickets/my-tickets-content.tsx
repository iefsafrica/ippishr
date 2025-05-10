"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  Plus,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  PauseCircle,
  MessageSquare,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

// Mock data for tickets - filtered to only show current user's tickets
const mockTickets = [
  {
    id: "TICKET-1001",
    subject: "Unable to access payroll system",
    status: "open",
    priority: "high",
    department: "IT Support",
    createdBy: "Current User", // This would be the current user
    createdAt: "2023-05-08T10:30:00",
    lastUpdated: "2023-05-08T14:45:00",
    assignedTo: "Sarah Johnson",
    description: "I'm unable to access the payroll system. It shows an error message saying 'Connection failed'.",
    avatar: "/abstract-geometric-shapes.png",
    isAssignedToMe: true,
  },
  {
    id: "TICKET-1005",
    subject: "Password reset required",
    status: "in-progress",
    priority: "medium",
    department: "IT Support",
    createdBy: "Current User", // This would be the current user
    createdAt: "2023-05-08T08:30:00",
    lastUpdated: "2023-05-08T09:15:00",
    assignedTo: "Current User", // Assigned to current user
    description:
      "I need my password reset for the employee portal. I've tried the forgot password option but didn't receive any email.",
    avatar: "/abstract-geometric-shapes.png",
    isAssignedToMe: true,
  },
  {
    id: "TICKET-1008",
    subject: "Request for additional monitor",
    status: "closed",
    priority: "low",
    department: "Admin",
    createdBy: "Current User", // This would be the current user
    createdAt: "2023-05-04T11:20:00",
    lastUpdated: "2023-05-06T15:30:00",
    assignedTo: "Michael Brown",
    description: "I would like to request an additional monitor for my workstation to improve productivity.",
    avatar: "/abstract-geometric-shapes.png",
    isAssignedToMe: false,
  },
  {
    id: "TICKET-1010",
    subject: "VPN connection issues",
    status: "on-hold",
    priority: "high",
    department: "IT Support",
    createdBy: "Current User", // This would be the current user
    createdAt: "2023-05-07T09:45:00",
    lastUpdated: "2023-05-07T14:20:00",
    assignedTo: "Jennifer Davis",
    description: "I'm experiencing issues connecting to the VPN when working remotely. The connection keeps dropping.",
    avatar: "/abstract-geometric-shapes.png",
    isAssignedToMe: false,
  },
]

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  const statusConfig = {
    open: { color: "bg-blue-100 text-blue-800 hover:bg-blue-100", icon: <Clock className="h-3 w-3 mr-1" /> },
    "in-progress": {
      color: "bg-amber-100 text-amber-800 hover:bg-amber-100",
      icon: <PauseCircle className="h-3 w-3 mr-1" />,
    },
    "on-hold": {
      color: "bg-purple-100 text-purple-800 hover:bg-purple-100",
      icon: <AlertCircle className="h-3 w-3 mr-1" />,
    },
    closed: {
      color: "bg-green-100 text-green-800 hover:bg-green-100",
      icon: <CheckCircle2 className="h-3 w-3 mr-1" />,
    },
    cancelled: { color: "bg-red-100 text-red-800 hover:bg-red-100", icon: <XCircle className="h-3 w-3 mr-1" /> },
  }

  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.open

  return (
    <Badge variant="outline" className={`flex items-center ${config.color}`}>
      {config.icon}
      {status.charAt(0).toUpperCase() + status.slice(1).replace("-", " ")}
    </Badge>
  )
}

// Priority badge component
const PriorityBadge = ({ priority }: { priority: string }) => {
  const priorityConfig = {
    low: { color: "bg-green-100 text-green-800 hover:bg-green-100" },
    medium: { color: "bg-amber-100 text-amber-800 hover:bg-amber-100" },
    high: { color: "bg-red-100 text-red-800 hover:bg-red-100" },
  }

  const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium

  return (
    <Badge variant="outline" className={`${config.color}`}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </Badge>
  )
}

// Format date function
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export default function MyTicketsContent() {
  const [activeTab, setActiveTab] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<(typeof mockTickets)[0] | null>(null)
  const [isTicketDetailsOpen, setIsTicketDetailsOpen] = useState(false)

  // Filter tickets based on active tab and search query
  const filteredTickets = mockTickets.filter((ticket) => {
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "created" && ticket.createdBy === "Current User") ||
      (activeTab === "assigned" && ticket.assignedTo === "Current User")
    const matchesSearch =
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTab && matchesSearch
  })

  // Count tickets by status
  const ticketCounts = {
    all: mockTickets.length,
    created: mockTickets.filter((t) => t.createdBy === "Current User").length,
    assigned: mockTickets.filter((t) => t.assignedTo === "Current User").length,
  }

  const handleTicketClick = (ticket: (typeof mockTickets)[0]) => {
    setSelectedTicket(ticket)
    setIsTicketDetailsOpen(true)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Tickets</h1>
          <p className="text-muted-foreground">View and manage your support tickets</p>
        </div>
        <Dialog open={isCreateTicketOpen} onOpenChange={setIsCreateTicketOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#008751] hover:bg-[#007545]">
              <Plus className="mr-2 h-4 w-4" />
              Create Ticket
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle>Create New Support Ticket</DialogTitle>
              <DialogDescription>Fill in the details below to create a new support ticket.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="Brief description of the issue" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="department">Department</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="it-support">IT Support</SelectItem>
                      <SelectItem value="hr">HR</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                      <SelectItem value="admin">Administration</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" placeholder="Detailed description of the issue" className="min-h-[120px]" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="attachment">Attachment (optional)</Label>
                <Input id="attachment" type="file" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateTicketOpen(false)}>
                Cancel
              </Button>
              <Button className="bg-[#008751] hover:bg-[#007545]" onClick={() => setIsCreateTicketOpen(false)}>
                Submit Ticket
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tickets by ID or subject..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select defaultValue="all">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="on-hold">On Hold</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" className="flex items-center">
          <Filter className="mr-2 h-4 w-4" />
          More Filters
        </Button>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="all">All Tickets ({ticketCounts.all})</TabsTrigger>
          <TabsTrigger value="created">Created by Me ({ticketCounts.created})</TabsTrigger>
          <TabsTrigger value="assigned">Assigned to Me ({ticketCounts.assigned})</TabsTrigger>
        </TabsList>
        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <CardHeader className="px-6 py-4">
              <div className="grid grid-cols-12 text-sm font-medium text-muted-foreground">
                <div className="col-span-5">Subject</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2">Priority</div>
                <div className="col-span-2">Last Updated</div>
                <div className="col-span-1">Assigned To</div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredTickets.length > 0 ? (
                <div className="divide-y">
                  {filteredTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="grid grid-cols-12 items-center px-6 py-4 hover:bg-muted/50 cursor-pointer"
                      onClick={() => handleTicketClick(ticket)}
                    >
                      <div className="col-span-5 flex items-center space-x-4">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={ticket.avatar || "/placeholder.svg"} alt={ticket.createdBy} />
                          <AvatarFallback>{ticket.createdBy.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{ticket.subject}</p>
                          <p className="text-xs text-muted-foreground">
                            {ticket.id} • {ticket.createdBy === "Current User" ? "You" : ticket.createdBy}
                          </p>
                        </div>
                      </div>
                      <div className="col-span-2">
                        <StatusBadge status={ticket.status} />
                      </div>
                      <div className="col-span-2">
                        <PriorityBadge priority={ticket.priority} />
                      </div>
                      <div className="col-span-2 text-sm text-muted-foreground">{formatDate(ticket.lastUpdated)}</div>
                      <div className="col-span-1">
                        {ticket.assignedTo !== "Unassigned" ? (
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              {ticket.assignedTo === "Current User"
                                ? "You"
                                : ticket.assignedTo
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          <Badge variant="outline" className="bg-gray-100 text-gray-800">
                            Unassigned
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="rounded-full bg-muted p-3">
                    <MessageSquare className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">No tickets found</h3>
                  <p className="mt-2 text-sm text-muted-foreground text-center max-w-sm">
                    No tickets match your current filters. Try adjusting your search or create a new ticket.
                  </p>
                  <Button className="mt-4 bg-[#008751] hover:bg-[#007545]" onClick={() => setIsCreateTicketOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Ticket
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Ticket Details Dialog */}
      <Dialog open={isTicketDetailsOpen} onOpenChange={setIsTicketDetailsOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          {selectedTicket && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <DialogTitle>{selectedTicket.subject}</DialogTitle>
                    <span className="text-sm text-muted-foreground">({selectedTicket.id})</span>
                  </div>
                  <StatusBadge status={selectedTicket.status} />
                </div>
                <DialogDescription>
                  Created by {selectedTicket.createdBy === "Current User" ? "You" : selectedTicket.createdBy} on{" "}
                  {formatDate(selectedTicket.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-3 gap-4 py-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Department</p>
                  <p className="text-sm">{selectedTicket.department}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Priority</p>
                  <PriorityBadge priority={selectedTicket.priority} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Assigned To</p>
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback>
                        {selectedTicket.assignedTo === "Current User"
                          ? "You"
                          : selectedTicket.assignedTo !== "Unassigned"
                            ? selectedTicket.assignedTo
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                            : "UN"}
                      </AvatarFallback>
                    </Avatar>
                    <p className="text-sm">
                      {selectedTicket.assignedTo === "Current User" ? "You" : selectedTicket.assignedTo}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">Description</h4>
                  <div className="bg-muted/50 p-4 rounded-md text-sm">{selectedTicket.description}</div>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-2">Activity</h4>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-4">
                      <Avatar className="h-8 w-8 mt-1">
                        <AvatarImage src="/admin-interface.png" alt="Admin" />
                        <AvatarFallback>AD</AvatarFallback>
                      </Avatar>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium">System Admin</p>
                          <p className="text-xs text-muted-foreground">{formatDate(selectedTicket.lastUpdated)}</p>
                        </div>
                        <p className="text-sm">
                          Ticket assigned to{" "}
                          {selectedTicket.assignedTo === "Current User" ? "you" : selectedTicket.assignedTo}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <Avatar className="h-8 w-8 mt-1">
                        <AvatarFallback>
                          {selectedTicket.assignedTo === "Current User"
                            ? "You"
                            : selectedTicket.assignedTo !== "Unassigned"
                              ? selectedTicket.assignedTo
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                              : "UN"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium">
                            {selectedTicket.assignedTo === "Current User" ? "You" : selectedTicket.assignedTo}
                          </p>
                          <p className="text-xs text-muted-foreground">{formatDate(selectedTicket.lastUpdated)}</p>
                        </div>
                        <p className="text-sm">Changed status to {selectedTicket.status.replace("-", " ")}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="text-sm font-medium">Add Response</h4>
                <Textarea placeholder="Type your response here..." className="min-h-[100px]" />
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-1" />
                      Attach File
                    </Button>
                    <Select>
                      <SelectTrigger className="w-[180px] h-9">
                        <SelectValue placeholder="Update Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="on-hold">On Hold</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="bg-[#008751] hover:bg-[#007545]">Submit Response</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
