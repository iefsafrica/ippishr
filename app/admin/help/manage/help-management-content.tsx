"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Loader2, Plus, Pencil, Trash2, FileUp, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface FAQ {
  id: number
  question: string
  answer: string
  category: string
  is_published: boolean
  created_at: string
  updated_at: string
}

interface UserGuide {
  id: number
  title: string
  description: string
  file_path: string
  file_size: string
  file_type: string
  category: string
  is_published: boolean
  created_at: string
  updated_at: string
}

interface SupportTicket {
  id: number
  name: string
  email: string
  subject: string
  message: string
  status: string
  created_at: string
  updated_at: string
  assigned_to: string | null
  resolved_at: string | null
}

export function HelpManagementContent() {
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [guides, setGuides] = useState<UserGuide[]>([])
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDbSetupLoading, setIsDbSetupLoading] = useState(false)

  // FAQ form state
  const [faqFormOpen, setFaqFormOpen] = useState(false)
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null)
  const [faqForm, setFaqForm] = useState({
    question: "",
    answer: "",
    category: "general",
    is_published: true,
  })

  // Guide form state
  const [guideFormOpen, setGuideFormOpen] = useState(false)
  const [editingGuide, setEditingGuide] = useState<UserGuide | null>(null)
  const [guideForm, setGuideForm] = useState({
    title: "",
    description: "",
    file_path: "",
    file_size: "",
    file_type: "PDF",
    category: "general",
    is_published: true,
  })

  // Ticket management state
  const [ticketDetailsOpen, setTicketDetailsOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [ticketResponse, setTicketResponse] = useState("")
  const [ticketStatus, setTicketStatus] = useState("open")
  const [isSubmittingResponse, setIsSubmittingResponse] = useState(false)

  const { toast } = useToast()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Fetch FAQs
      const faqResponse = await fetch("/api/admin/help/faqs")
      if (!faqResponse.ok) {
        throw new Error("Failed to fetch FAQs")
      }
      const faqData = await faqResponse.json()
      setFaqs(faqData.faqs || [])

      // Fetch User Guides
      const guidesResponse = await fetch("/api/admin/help/guides")
      if (!guidesResponse.ok) {
        throw new Error("Failed to fetch user guides")
      }
      const guidesData = await guidesResponse.json()
      setGuides(guidesData.guides || [])

      // Fetch Support Tickets
      const ticketsResponse = await fetch("/api/admin/help/support")
      if (!ticketsResponse.ok) {
        throw new Error("Failed to fetch support tickets")
      }
      const ticketsData = await ticketsResponse.json()
      setTickets(ticketsData.tickets || [])
    } catch (err) {
      console.error("Error fetching help data:", err)
      setError("Failed to load help content. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  const setupHelpDatabase = async () => {
    setIsDbSetupLoading(true)
    try {
      const response = await fetch("/api/admin/help/setup", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to set up help database")
      }

      toast({
        title: "Success",
        description: "Help database has been set up successfully.",
      })

      // Refresh data
      fetchData()
    } catch (err) {
      console.error("Error setting up help database:", err)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to set up help database. Please try again.",
      })
    } finally {
      setIsDbSetupLoading(false)
    }
  }

  // FAQ Management
  const handleFaqFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFaqForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleFaqPublishedChange = (value: string) => {
    setFaqForm((prev) => ({
      ...prev,
      is_published: value === "true",
    }))
  }

  const handleFaqCategoryChange = (value: string) => {
    setFaqForm((prev) => ({
      ...prev,
      category: value,
    }))
  }

  const openFaqForm = (faq?: FAQ) => {
    if (faq) {
      setEditingFaq(faq)
      setFaqForm({
        question: faq.question,
        answer: faq.answer,
        category: faq.category,
        is_published: faq.is_published,
      })
    } else {
      setEditingFaq(null)
      setFaqForm({
        question: "",
        answer: "",
        category: "general",
        is_published: true,
      })
    }
    setFaqFormOpen(true)
  }

  const closeFaqForm = () => {
    setFaqFormOpen(false)
    setEditingFaq(null)
  }

  const handleFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editingFaq ? `/api/admin/help/faqs/${editingFaq.id}` : "/api/admin/help/faqs"

      const method = editingFaq ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(faqForm),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to save FAQ")
      }

      toast({
        title: "Success",
        description: editingFaq ? "FAQ updated successfully" : "FAQ created successfully",
      })

      closeFaqForm()
      fetchData()
    } catch (err) {
      console.error("Error saving FAQ:", err)
      toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save FAQ",
      })
    }
  }

  const handleDeleteFaq = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/help/faqs/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete FAQ")
      }

      toast({
        title: "Success",
        description: "FAQ deleted successfully",
      })

      fetchData()
    } catch (err) {
      console.error("Error deleting FAQ:", err)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete FAQ",
      })
    }
  }

  // Guide Management
  const handleGuideFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setGuideForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleGuidePublishedChange = (value: string) => {
    setGuideForm((prev) => ({
      ...prev,
      is_published: value === "true",
    }))
  }

  const handleGuideCategoryChange = (value: string) => {
    setGuideForm((prev) => ({
      ...prev,
      category: value,
    }))
  }

  const handleGuideFileTypeChange = (value: string) => {
    setGuideForm((prev) => ({
      ...prev,
      file_type: value,
    }))
  }

  const openGuideForm = (guide?: UserGuide) => {
    if (guide) {
      setEditingGuide(guide)
      setGuideForm({
        title: guide.title,
        description: guide.description,
        file_path: guide.file_path,
        file_size: guide.file_size,
        file_type: guide.file_type,
        category: guide.category,
        is_published: guide.is_published,
      })
    } else {
      setEditingGuide(null)
      setGuideForm({
        title: "",
        description: "",
        file_path: "",
        file_size: "",
        file_type: "PDF",
        category: "general",
        is_published: true,
      })
    }
    setGuideFormOpen(true)
  }

  const closeGuideForm = () => {
    setGuideFormOpen(false)
    setEditingGuide(null)
  }

  const handleGuideSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editingGuide ? `/api/admin/help/guides/${editingGuide.id}` : "/api/admin/help/guides"

      const method = editingGuide ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(guideForm),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to save user guide")
      }

      toast({
        title: "Success",
        description: editingGuide ? "User guide updated successfully" : "User guide created successfully",
      })

      closeGuideForm()
      fetchData()
    } catch (err) {
      console.error("Error saving user guide:", err)
      toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save user guide",
      })
    }
  }

  const handleDeleteGuide = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/help/guides/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete user guide")
      }

      toast({
        title: "Success",
        description: "User guide deleted successfully",
      })

      fetchData()
    } catch (err) {
      console.error("Error deleting user guide:", err)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete user guide",
      })
    }
  }

  // Support Ticket Management
  const openTicketDetails = (ticket: SupportTicket) => {
    setSelectedTicket(ticket)
    setTicketStatus(ticket.status)
    setTicketResponse("")
    setTicketDetailsOpen(true)
  }

  const closeTicketDetails = () => {
    setTicketDetailsOpen(false)
    setSelectedTicket(null)
  }

  const handleTicketStatusChange = (value: string) => {
    setTicketStatus(value)
  }

  const handleTicketResponseChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTicketResponse(e.target.value)
  }

  const handleTicketResponseSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedTicket) return

    setIsSubmittingResponse(true)

    try {
      const response = await fetch(`/api/admin/help/support/${selectedTicket.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: ticketStatus,
          admin_response: ticketResponse,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update support ticket")
      }

      toast({
        title: "Success",
        description: "Response sent and ticket updated successfully",
      })

      closeTicketDetails()
      fetchData()
    } catch (err) {
      console.error("Error updating support ticket:", err)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update support ticket",
      })
    } finally {
      setIsSubmittingResponse(false)
    }
  }

  const handleDeleteTicket = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/help/support/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete support ticket")
      }

      toast({
        title: "Success",
        description: "Support ticket deleted successfully",
      })

      fetchData()
    } catch (err) {
      console.error("Error deleting support ticket:", err)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete support ticket",
      })
    }
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
          <p className="mt-2 text-muted-foreground">Loading help management...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Help Content Management</h1>
          <p className="text-muted-foreground">Manage FAQs, user guides, and support tickets</p>
        </div>
        <Button onClick={setupHelpDatabase} disabled={isDbSetupLoading} variant="outline">
          {isDbSetupLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Setting Up...
            </>
          ) : (
            "Setup Help Database"
          )}
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="relative mb-6">
        <Input
          type="search"
          placeholder="Search help content..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-4 pr-10"
        />
      </div>

      <Tabs defaultValue="faqs" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="faqs">FAQs</TabsTrigger>
          <TabsTrigger value="guides">User Guides</TabsTrigger>
          <TabsTrigger value="tickets">Support Tickets</TabsTrigger>
        </TabsList>

        {/* FAQs Tab */}
        <TabsContent value="faqs" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Frequently Asked Questions</CardTitle>
                <CardDescription>Manage FAQs for the help section</CardDescription>
              </div>
              <Button onClick={() => openFaqForm()}>
                <Plus className="mr-2 h-4 w-4" />
                Add FAQ
              </Button>
            </CardHeader>
            <CardContent>
              {faqs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No FAQs found. Add your first FAQ to get started.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Question</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Published</TableHead>
                      <TableHead>Last Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {faqs
                      .filter(
                        (faq) =>
                          searchQuery === "" ||
                          faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          faq.category.toLowerCase().includes(searchQuery.toLowerCase()),
                      )
                      .map((faq) => (
                        <TableRow key={faq.id}>
                          <TableCell className="font-medium">{faq.question}</TableCell>
                          <TableCell>{faq.category}</TableCell>
                          <TableCell>{faq.is_published ? "Yes" : "No"}</TableCell>
                          <TableCell>{formatDate(faq.updated_at)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openFaqForm(faq)}>
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">Edit</span>
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                    <span className="sr-only">Delete</span>
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete this FAQ. This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-red-600 hover:bg-red-700"
                                      onClick={() => handleDeleteFaq(faq.id)}
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Guides Tab */}
        <TabsContent value="guides" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>User Guides</CardTitle>
                <CardDescription>Manage user guides and documentation</CardDescription>
              </div>
              <Button onClick={() => openGuideForm()}>
                <Plus className="mr-2 h-4 w-4" />
                Add Guide
              </Button>
            </CardHeader>
            <CardContent>
              {guides.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No user guides found. Add your first guide to get started.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>File Type</TableHead>
                      <TableHead>Published</TableHead>
                      <TableHead>Last Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {guides
                      .filter(
                        (guide) =>
                          searchQuery === "" ||
                          guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          guide.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          guide.category.toLowerCase().includes(searchQuery.toLowerCase()),
                      )
                      .map((guide) => (
                        <TableRow key={guide.id}>
                          <TableCell className="font-medium">{guide.title}</TableCell>
                          <TableCell>{guide.category}</TableCell>
                          <TableCell>{guide.file_type}</TableCell>
                          <TableCell>{guide.is_published ? "Yes" : "No"}</TableCell>
                          <TableCell>{formatDate(guide.updated_at)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openGuideForm(guide)}>
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">Edit</span>
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                    <span className="sr-only">Delete</span>
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete this user guide. This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-red-600 hover:bg-red-700"
                                      onClick={() => handleDeleteGuide(guide.id)}
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Support Tickets Tab */}
        <TabsContent value="tickets" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Support Tickets</CardTitle>
              <CardDescription>Manage and respond to support tickets</CardDescription>
            </CardHeader>
            <CardContent>
              {tickets.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No support tickets found.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>From</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tickets
                      .filter(
                        (ticket) =>
                          searchQuery === "" ||
                          ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ticket.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ticket.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ticket.email.toLowerCase().includes(searchQuery.toLowerCase()),
                      )
                      .map((ticket) => (
                        <TableRow key={ticket.id}>
                          <TableCell className="font-medium">{ticket.subject}</TableCell>
                          <TableCell>{ticket.name}</TableCell>
                          <TableCell>
                            <span
                              className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                                ticket.status === "open"
                                  ? "bg-blue-100 text-blue-800"
                                  : ticket.status === "in-progress"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : ticket.status === "resolved"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {ticket.status}
                            </span>
                          </TableCell>
                          <TableCell>{formatDate(ticket.created_at)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openTicketDetails(ticket)}>
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">View/Respond</span>
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                    <span className="sr-only">Delete</span>
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete this support ticket. This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-red-600 hover:bg-red-700"
                                      onClick={() => handleDeleteTicket(ticket.id)}
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* FAQ Form Dialog */}
      <Dialog open={faqFormOpen} onOpenChange={setFaqFormOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingFaq ? "Edit FAQ" : "Add New FAQ"}</DialogTitle>
            <DialogDescription>
              {editingFaq ? "Update the FAQ details below." : "Fill in the details for the new FAQ."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleFaqSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="question">Question</Label>
                <Input id="question" name="question" value={faqForm.question} onChange={handleFaqFormChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="answer">Answer</Label>
                <Textarea
                  id="answer"
                  name="answer"
                  rows={5}
                  value={faqForm.answer}
                  onChange={handleFaqFormChange}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={faqForm.category} onValueChange={handleFaqCategoryChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="account">Account</SelectItem>
                      <SelectItem value="documents">Documents</SelectItem>
                      <SelectItem value="process">Process</SelectItem>
                      <SelectItem value="technical">Technical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="is_published">Published</Label>
                  <Select value={faqForm.is_published ? "true" : "false"} onValueChange={handleFaqPublishedChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Published status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Yes</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeFaqForm}>
                Cancel
              </Button>
              <Button type="submit">{editingFaq ? "Update FAQ" : "Add FAQ"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* User Guide Form Dialog */}
      <Dialog open={guideFormOpen} onOpenChange={setGuideFormOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingGuide ? "Edit User Guide" : "Add New User Guide"}</DialogTitle>
            <DialogDescription>
              {editingGuide ? "Update the user guide details below." : "Fill in the details for the new user guide."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleGuideSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" value={guideForm.title} onChange={handleGuideFormChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  rows={3}
                  value={guideForm.description}
                  onChange={handleGuideFormChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="file_path">File Path</Label>
                <div className="flex gap-2">
                  <Input
                    id="file_path"
                    name="file_path"
                    value={guideForm.file_path}
                    onChange={handleGuideFormChange}
                    required
                    placeholder="/guides/example.pdf"
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" className="flex-shrink-0">
                    <FileUp className="mr-2 h-4 w-4" />
                    Browse
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Enter the path to the file or use the browse button to upload a file.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="file_size">File Size</Label>
                  <Input
                    id="file_size"
                    name="file_size"
                    value={guideForm.file_size}
                    onChange={handleGuideFormChange}
                    required
                    placeholder="e.g., 2.4 MB"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="file_type">File Type</Label>
                  <Select value={guideForm.file_type} onValueChange={handleGuideFileTypeChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select file type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PDF">PDF</SelectItem>
                      <SelectItem value="DOCX">DOCX</SelectItem>
                      <SelectItem value="XLSX">XLSX</SelectItem>
                      <SelectItem value="PPTX">PPTX</SelectItem>
                      <SelectItem value="ZIP">ZIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={guideForm.category} onValueChange={handleGuideCategoryChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="employee">Employee</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="documents">Documents</SelectItem>
                      <SelectItem value="registration">Registration</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="is_published">Published</Label>
                  <Select value={guideForm.is_published ? "true" : "false"} onValueChange={handleGuidePublishedChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Published status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Yes</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeGuideForm}>
                Cancel
              </Button>
              <Button type="submit">{editingGuide ? "Update Guide" : "Add Guide"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Support Ticket Details Dialog */}
      <Dialog open={ticketDetailsOpen} onOpenChange={setTicketDetailsOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Support Ticket #{selectedTicket?.id}</DialogTitle>
            <DialogDescription>View and respond to this support ticket.</DialogDescription>
          </DialogHeader>
          {selectedTicket && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">From</p>
                  <p className="text-sm">{selectedTicket.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedTicket.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Date</p>
                  <p className="text-sm">{formatDate(selectedTicket.created_at)}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">Subject</p>
                <p className="text-sm">{selectedTicket.subject}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Message</p>
                <div className="mt-1 rounded-md border p-3 text-sm">{selectedTicket.message}</div>
              </div>
              <form onSubmit={handleTicketResponseSubmit}>
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={ticketStatus} onValueChange={handleTicketStatusChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="response">Response</Label>
                    <Textarea
                      id="response"
                      rows={5}
                      value={ticketResponse}
                      onChange={handleTicketResponseChange}
                      placeholder="Enter your response to the user..."
                    />
                    <p className="text-xs text-muted-foreground">This response will be sent to the user via email.</p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={closeTicketDetails}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmittingResponse || !ticketResponse.trim()}>
                    {isSubmittingResponse ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      "Send Response"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
