"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { Download, Mail, Phone, Clock, Loader2, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface FAQ {
  id: number
  question: string
  answer: string
  category: string
}

interface UserGuide {
  id: number
  title: string
  description: string
  file_path: string
  file_size: string
  file_type: string
  category: string
}

interface ContactForm {
  name: string
  email: string
  subject: string
  message: string
}

export default function HelpContent() {
  const [searchQuery, setSearchQuery] = useState("")
  const [contactForm, setContactForm] = useState<ContactForm>({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [guides, setGuides] = useState<UserGuide[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const { toast } = useToast()
  const [isLoadingFaqs, setIsLoadingFaqs] = useState(false)
  const [isLoadingGuides, setIsLoadingGuides] = useState(false)
  const [supportForm, setSupportForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [activeTab, setActiveTab] = useState("faqs")

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    fetchFaqs()
    fetchGuides()
  }

  // Update the fetchFaqs function to use the real API endpoint
  const fetchFaqs = async (category?: string, search?: string) => {
    setIsLoadingFaqs(true)
    try {
      let url = "/api/admin/help/faqs"
      const params = new URLSearchParams()

      if (category) {
        params.append("category", category)
      }

      if (search) {
        params.append("search", search)
      }

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error("Failed to fetch FAQs")
      }

      const data = await response.json()
      setFaqs(data.faqs || [])
    } catch (error) {
      console.error("Error fetching FAQs:", error)
      setError("Failed to load FAQs. Please try again later.")
    } finally {
      setIsLoadingFaqs(false)
    }
  }

  // Update the fetchGuides function to use the real API endpoint
  const fetchGuides = async (category?: string, search?: string) => {
    setIsLoadingGuides(true)
    try {
      let url = "/api/admin/help/guides"
      const params = new URLSearchParams()

      if (category) {
        params.append("category", category)
      }

      if (search) {
        params.append("search", search)
      }

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error("Failed to fetch user guides")
      }

      const data = await response.json()
      setGuides(data.guides || [])
    } catch (error) {
      console.error("Error fetching user guides:", error)
      setError("Failed to load user guides. Please try again later.")
    } finally {
      setIsLoadingGuides(false)
    }
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleContactFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setSupportForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Update the submitSupportTicket function to use the real API endpoint
  const submitSupportTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/admin/help/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(supportForm),
      })

      if (!response.ok) {
        throw new Error("Failed to submit support ticket")
      }

      toast({
        title: "Support ticket submitted",
        description: "We have received your request and will respond shortly.",
      })

      setSupportForm({
        name: "",
        email: "",
        subject: "",
        message: "",
      })

      setActiveTab("faqs")
    } catch (error) {
      console.error("Error submitting support ticket:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit support ticket. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredFaqs = searchQuery
    ? faqs.filter(
        (faq) =>
          faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          faq.answer.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : faqs

  const filteredGuides = searchQuery
    ? guides.filter(
        (guide) =>
          guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          guide.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : guides

  const handleDownload = (guidePath: string, guideTitle: string) => {
    // In a real implementation, this would trigger a download
    // For now, we'll just show a toast
    toast({
      title: "Download started",
      description: `Downloading ${guideTitle}...`,
    })

    // In a real implementation, you would use something like:
    // window.open(guidePath, '_blank')
  }

  if (isLoading || isLoadingFaqs || isLoadingGuides) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
          <p className="mt-2 text-muted-foreground">Loading help content...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Help & Support</h1>
        <p className="text-muted-foreground">Get assistance with using the IPPIS system.</p>
      </div>

      {error && !isLoading && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="relative mb-6">
        <Input
          type="search"
          placeholder="Search for help topics..."
          value={searchQuery}
          onChange={handleSearchChange}
          className="pl-4 pr-10"
        />
      </div>

      <Tabs defaultValue={activeTab} className="w-full" value={activeTab} onValueChange={(tab) => setActiveTab(tab)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="faqs">FAQs</TabsTrigger>
          <TabsTrigger value="guides">User Guides</TabsTrigger>
          <TabsTrigger value="contact">Contact Support</TabsTrigger>
        </TabsList>

        <TabsContent value="faqs" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredFaqs.length === 0 ? (
                <p className="text-center py-4 text-muted-foreground">
                  {searchQuery ? "No FAQs match your search query." : "No FAQs available."}
                </p>
              ) : (
                <Accordion type="single" collapsible className="w-full">
                  {filteredFaqs.map((faq) => (
                    <AccordionItem key={faq.id} value={`item-${faq.id}`}>
                      <AccordionTrigger>{faq.question}</AccordionTrigger>
                      <AccordionContent>{faq.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="guides" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>User Guides & Documentation</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredGuides.length === 0 ? (
                <p className="text-center py-4 text-muted-foreground">
                  {searchQuery ? "No guides match your search query." : "No guides available."}
                </p>
              ) : (
                <div className="grid gap-4">
                  {filteredGuides.map((guide) => (
                    <div key={guide.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">{guide.title}</h3>
                        <p className="text-sm text-muted-foreground">{guide.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {guide.file_size} • {guide.file_type}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={() => handleDownload(guide.file_path, guide.title)}
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Email Support</p>
                    <p className="text-sm text-muted-foreground">support@ippis.gov.ng</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Phone Support</p>
                    <p className="text-sm text-muted-foreground">+234 (0) 1234 5678</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Support Hours</p>
                    <p className="text-sm text-muted-foreground">Monday - Friday, 8:00 AM - 5:00 PM</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Send a Message</CardTitle>
              </CardHeader>
              <CardContent>
                {submitSuccess ? (
                  <Alert className="bg-green-50 border-green-200">
                    <AlertTitle className="text-green-800">Message Sent</AlertTitle>
                    <AlertDescription className="text-green-700">
                      Your support request has been submitted successfully. We'll get back to you as soon as possible.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <form onSubmit={submitSupportTicket} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        name="name"
                        value={supportForm.name}
                        onChange={handleContactFormChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={supportForm.email}
                        onChange={handleContactFormChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        name="subject"
                        value={supportForm.subject}
                        onChange={handleContactFormChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">Message</Label>
                      <Textarea
                        id="message"
                        name="message"
                        rows={4}
                        value={supportForm.message}
                        onChange={handleContactFormChange}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full bg-green-700 hover:bg-green-800" disabled={isSubmitting}>
                      {isSubmitting ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
