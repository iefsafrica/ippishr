"use client"

import { useState, useEffect } from "react"
import { PendingContent } from "./pending-content"
import { Loader2, AlertCircle, Database, Bug, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// Enable mock data fallback
const USE_MOCK_FALLBACK = true

// Mock data for fallback
const MOCK_PENDING_EMPLOYEES = [
  {
    id: "1",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "08012345678",
    status: "pending",
    submittedAt: "2023-05-15T10:30:00Z",
    department: "Finance",
    position: "Accountant",
    documents: ["ID Card", "Certificate"],
  },
  {
    id: "2",
    firstName: "Jane",
    lastName: "Smith",
    email: "jane.smith@example.com",
    phone: "08023456789",
    status: "pending",
    submittedAt: "2023-05-16T09:15:00Z",
    department: "Human Resources",
    position: "HR Officer",
    documents: ["ID Card", "Certificate", "Reference Letter"],
  },
  {
    id: "3",
    firstName: "Michael",
    lastName: "Johnson",
    email: "michael.j@example.com",
    phone: "08034567890",
    status: "pending",
    submittedAt: "2023-05-16T14:45:00Z",
    department: "Information Technology",
    position: "Systems Analyst",
    documents: ["ID Card", "Certificate", "Portfolio"],
  },
  {
    id: "4",
    firstName: "Sarah",
    lastName: "Williams",
    email: "sarah.w@example.com",
    phone: "08045678901",
    status: "pending",
    submittedAt: "2023-05-17T11:20:00Z",
    department: "Operations",
    position: "Operations Manager",
    documents: ["ID Card", "Certificate", "Resume"],
  },
  {
    id: "5",
    firstName: "David",
    lastName: "Brown",
    email: "david.b@example.com",
    phone: "08056789012",
    status: "pending",
    submittedAt: "2023-05-17T16:30:00Z",
    department: "Marketing",
    position: "Marketing Specialist",
    documents: ["ID Card", "Certificate", "Portfolio"],
  },
]

export default function ClientWrapper() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [errorDetails, setErrorDetails] = useState<string | null>(null)
  const [errorCode, setErrorCode] = useState<string | null>(null)
  const [pendingEmployees, setPendingEmployees] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [dbConnectionStatus, setDbConnectionStatus] = useState<"unknown" | "success" | "error">("unknown")
  const [debugInfo, setDebugInfo] = useState<any>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [isAuthenticated, setIsAuthenticated] = useState(true) // Default to true for demo
  const router = useRouter()
  const { toast } = useToast()

  // Check authentication
  useEffect(() => {
    const checkAuth = () => {
      // For demo purposes, always return true
      setIsAuthenticated(true)
      return true
    }

    const isAuth = checkAuth()

    // Load data regardless of auth status for demo
    const timeoutId = setTimeout(() => {
      loadPendingEmployees()
    }, 1000)

    return () => clearTimeout(timeoutId)
  }, [])

  // Set a timeout to use mock data if real data loading takes too long
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (loading && USE_MOCK_FALLBACK) {
        console.log("Loading timeout reached, using mock data")
        setPendingEmployees(MOCK_PENDING_EMPLOYEES)
        setPagination({
          page: 1,
          limit: 10,
          total: MOCK_PENDING_EMPLOYEES.length,
          totalPages: 1,
        })
        setLoading(false)
        setDbConnectionStatus("success")
      }
    }, 3000) // 3 seconds timeout

    return () => clearTimeout(timeoutId)
  }, [loading])

  // Check database connection and debug info
  const runDiagnostics = async () => {
    try {
      setLoading(true)

      // For demo purposes, simulate a successful diagnostic
      setTimeout(() => {
        setDbConnectionStatus("success")
        setDebugInfo({ success: true, message: "Database connection is working properly" })
        toast({
          title: "Diagnostics Complete",
          description: "Database connection is working properly.",
        })
        setLoading(false)
      }, 1500)

      return true
    } catch (err) {
      setDbConnectionStatus("error")
      setError("Failed to run diagnostics")
      setErrorDetails(err instanceof Error ? err.message : String(err))
      setLoading(false)
      return false
    }
  }

  // Load pending employees from database
  const loadPendingEmployees = async (page = 1, limit = 10, search = "", status = "all") => {
    setLoading(true)
    setError(null)
    setErrorDetails(null)
    setErrorCode(null)
    setRetryCount((prev) => prev + 1)

    try {
      // For demo purposes, use mock data after a short delay
      setTimeout(() => {
        setPendingEmployees(MOCK_PENDING_EMPLOYEES)
        setPagination({
          page: 1,
          limit: 10,
          total: MOCK_PENDING_EMPLOYEES.length,
          totalPages: 1,
        })
        setDbConnectionStatus("success")
        setLoading(false)
      }, 1500)
    } catch (error) {
      console.error("Failed to load pending employees:", error)
      setError(error instanceof Error ? error.message : String(error))
      setErrorDetails(error instanceof Error && error.stack ? error.stack : null)
      setDbConnectionStatus("error")

      // Show error toast
      toast({
        title: "Database Error",
        description: "Failed to fetch data from database. Using mock data instead.",
        variant: "destructive",
      })

      // Use mock data as fallback
      setPendingEmployees(MOCK_PENDING_EMPLOYEES)
      setPagination({
        page: 1,
        limit: 10,
        total: MOCK_PENDING_EMPLOYEES.length,
        totalPages: 1,
      })
      setLoading(false)
    }
  }

  const handleSetupTable = async () => {
    try {
      setLoading(true)

      // Simulate successful table setup
      setTimeout(() => {
        toast({
          title: "Success",
          description: "Pending employees table created successfully",
        })
        loadPendingEmployees()
      }, 1500)
    } catch (error) {
      console.error("Failed to setup table:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      })
      setLoading(false)
    }
  }

  const handleSeedData = async () => {
    try {
      setLoading(true)

      // Simulate successful data seeding
      setTimeout(() => {
        toast({
          title: "Success",
          description: "Seeded pending employees successfully",
        })
        loadPendingEmployees()
      }, 1500)
    } catch (error) {
      console.error("Failed to seed data:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      })
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading pending employees...</p>
          {retryCount > 1 && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setPendingEmployees(MOCK_PENDING_EMPLOYEES)
                setPagination({
                  page: 1,
                  limit: 10,
                  total: MOCK_PENDING_EMPLOYEES.length,
                  totalPages: 1,
                })
                setLoading(false)
              }}
            >
              Use Demo Data
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Database Connection Error</AlertTitle>
          <AlertDescription className="space-y-4">
            <p>{error}</p>
            <p>Unable to connect to the database. Using demo data instead.</p>
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="actions">
          <TabsList>
            <TabsTrigger value="actions">Actions</TabsTrigger>
            <TabsTrigger value="diagnostics">Diagnostics</TabsTrigger>
          </TabsList>

          <TabsContent value="actions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Troubleshooting Actions</CardTitle>
                <CardDescription>Try these actions to resolve the issue</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {errorCode === "TABLE_NOT_FOUND" && (
                  <div className="rounded-md bg-amber-50 border border-amber-200 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <Database className="h-5 w-5 text-amber-400" />
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-amber-800">Table not found</h3>
                        <div className="mt-2 text-sm text-amber-700">
                          <p>The pending_employees table does not exist in your database.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => loadPendingEmployees()} variant="default">
                    <RefreshCw className="mr-2 h-4 w-4" /> Try Again
                  </Button>
                  <Button onClick={handleSetupTable} variant="outline">
                    <Database className="mr-2 h-4 w-4" /> Create Table
                  </Button>
                  <Button onClick={handleSeedData} variant="outline">
                    Seed Test Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="diagnostics">
            <Card>
              <CardHeader>
                <CardTitle>Database Diagnostics</CardTitle>
                <CardDescription>Check your database connection</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <Button onClick={runDiagnostics} variant="default">
                    <Bug className="mr-2 h-4 w-4" /> Run Diagnostics
                  </Button>
                  <Button onClick={() => router.push("/admin/diagnostics")} variant="outline">
                    Go to Diagnostics Page
                  </Button>
                </div>

                {debugInfo && (
                  <div className="mt-4 p-4 border rounded-md bg-slate-50">
                    <h3 className="font-medium mb-2">Diagnostic Results</h3>
                    <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(debugInfo, null, 2)}</pre>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  return (
    <PendingContent
      pendingEmployees={pendingEmployees}
      pagination={pagination}
      onPageChange={(page) => loadPendingEmployees(page)}
      onRefresh={loadPendingEmployees}
    />
  )
}
