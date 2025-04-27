"use client"

import { useState, useEffect } from "react"
import { PendingContent } from "./pending-content"
import { Loader2, AlertCircle, Database, Bug, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

// Enable debug mode in development
const DEBUG_MODE = process.env.NODE_ENV === "development" || true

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
  const [usingMockData, setUsingMockData] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const router = useRouter()
  const { toast } = useToast()

  // Check database connection and debug info
  const runDiagnostics = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/debug/pending")
      const data = await response.json()

      setDebugInfo(data)

      if (data.success) {
        setDbConnectionStatus("success")
        toast({
          title: "Diagnostics Complete",
          description: "Database connection is working properly.",
        })
        return true
      } else {
        setDbConnectionStatus("error")
        setError(`Database diagnostic error: ${data.error}`)
        setErrorDetails(data.details || null)
        return false
      }
    } catch (err) {
      setDbConnectionStatus("error")
      setError("Failed to run diagnostics")
      setErrorDetails(err instanceof Error ? err.message : String(err))
      return false
    } finally {
      setLoading(false)
    }
  }

  // Load mock data as a fallback
  const loadMockData = async (page = 1, limit = 10) => {
    try {
      setLoading(true)
      console.log("Using mock data fallback")
      const response = await fetch(`/api/admin/pending/mock?page=${page}&limit=${limit}`)
      const data = await response.json()

      if (data.success) {
        setPendingEmployees(data.data.pendingEmployees)
        setPagination(data.data.pagination)
        setUsingMockData(true)
        return true
      } else {
        throw new Error(data.error || "Failed to load mock data")
      }
    } catch (error) {
      console.error("Failed to load mock data:", error)
      return false
    } finally {
      setLoading(false)
    }
  }

  const loadPendingEmployees = async (page = 1, limit = 10, search = "", status = "all", useFallback = false) => {
    setLoading(true)

    // Reset retry count when explicitly called (not from fallback)
    if (!useFallback) {
      setRetryCount(0)
      setError(null)
      setErrorDetails(null)
      setErrorCode(null)
    }

    try {
      // If we're using fallback or have already tried the real API and failed
      if (useFallback || retryCount > 1) {
        await loadMockData(page, limit)

        if (!useFallback) {
          toast({
            title: "Using Demo Data",
            description: "Showing demo data because the database connection failed.",
            variant: "warning",
          })
        }
        return
      }

      // Build query parameters
      const params = new URLSearchParams()
      if (search) params.append("search", search)
      if (status !== "all") params.append("status", status)
      params.append("page", page.toString())
      params.append("limit", limit.toString())

      // Add cache-busting parameter
      params.append("_t", Date.now().toString())

      console.log(`Fetching pending employees: /api/admin/pending?${params.toString()}`)
      const response = await fetch(`/api/admin/pending?${params.toString()}`, {
        // Add cache control headers
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      })

      // Log the response status
      console.log(`Response status: ${response.status}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Server error: ${response.status}`)
      }

      const data = await response.json()
      console.log("Response data:", data)

      if (data.success) {
        // Check if data.data.pendingEmployees exists, otherwise use data.data directly
        if (data.data.pendingEmployees) {
          setPendingEmployees(data.data.pendingEmployees)
          setPagination(data.data.pagination)
        } else if (Array.isArray(data.data)) {
          setPendingEmployees(data.data)
          setPagination(pagination) // Keep existing pagination
        } else {
          console.warn("Unexpected data format:", data)
          setPendingEmployees([])
        }
        setUsingMockData(false)
      } else {
        setErrorCode(data.errorCode || null)
        throw new Error(data.error || "Failed to fetch pending employees")
      }
    } catch (error) {
      console.error("Failed to load pending employees:", error)
      setError(error instanceof Error ? error.message : String(error))
      setErrorDetails(error instanceof Error && error.stack ? error.stack : null)

      // Increment retry count
      setRetryCount((prev) => prev + 1)

      // If we've tried once and failed, use mock data
      if (retryCount >= 0 && !useFallback) {
        console.log("Retrying with mock data")
        loadPendingEmployees(page, limit, search, status, true)
        return
      }

      if (!useFallback) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : String(error),
          variant: "destructive",
        })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPendingEmployees()
  }, [])

  const handleSetupTable = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/setup-pending-table", {
        method: "POST",
      })

      const data = await response.json()

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Pending employees table created successfully",
        })

        // Reload the data
        await loadPendingEmployees()
      } else {
        throw new Error(data.error || "Failed to create table")
      }
    } catch (error) {
      console.error("Failed to setup table:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSeedData = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/seed-pending-employees", {
        method: "POST",
      })

      const data = await response.json()

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: data.message || "Seeded pending employees successfully",
        })

        // Reload the data
        await loadPendingEmployees()
      } else {
        throw new Error(data.error || "Failed to seed data")
      }
    } catch (error) {
      console.error("Failed to seed data:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (usingMockData) {
    return (
      <>
        <Alert variant="warning" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Using Demo Data</AlertTitle>
          <AlertDescription className="space-y-4">
            <p>Showing demo data because the database connection failed.</p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => loadPendingEmployees()} variant="outline" size="sm">
                <RefreshCw className="mr-2 h-4 w-4" /> Try Real Data
              </Button>
              <Button onClick={runDiagnostics} variant="outline" size="sm">
                <Bug className="mr-2 h-4 w-4" /> Run Diagnostics
              </Button>
            </div>
          </AlertDescription>
        </Alert>

        <PendingContent
          pendingEmployees={pendingEmployees}
          pagination={pagination}
          onPageChange={(page) => loadPendingEmployees(page, 10, "", "all", true)}
          onRefresh={() => loadPendingEmployees(1, 10, "", "all", true)}
        />
      </>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription className="space-y-4">
            <p>{error}</p>
            {errorDetails && DEBUG_MODE && (
              <details className="mt-2 text-sm">
                <summary className="font-medium">Error details</summary>
                <pre className="mt-2 whitespace-pre-wrap rounded bg-slate-950 p-4 text-xs text-white">
                  {errorDetails}
                </pre>
              </details>
            )}
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="actions">
          <TabsList>
            <TabsTrigger value="actions">Actions</TabsTrigger>
            <TabsTrigger value="diagnostics">Diagnostics</TabsTrigger>
            {DEBUG_MODE && <TabsTrigger value="debug">Debug Info</TabsTrigger>}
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
                  <Button onClick={() => loadPendingEmployees(1, 10, "", "all", true)} variant="outline">
                    Use Demo Data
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

          {DEBUG_MODE && (
            <TabsContent value="debug">
              <Card>
                <CardHeader>
                  <CardTitle>Debug Information</CardTitle>
                  <CardDescription>Technical details for troubleshooting</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium mb-1">Environment</h3>
                      <p className="text-sm text-muted-foreground">Mode: {process.env.NODE_ENV || "unknown"}</p>
                    </div>

                    <div>
                      <h3 className="font-medium mb-1">Database Status</h3>
                      <p className="text-sm text-muted-foreground">Connection: {dbConnectionStatus}</p>
                    </div>

                    <div>
                      <h3 className="font-medium mb-1">API Status</h3>
                      <p className="text-sm text-muted-foreground">Retry Count: {retryCount}</p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    onClick={() => console.log("Debug state:", { error, errorDetails, errorCode, debugInfo })}
                    variant="outline"
                    size="sm"
                  >
                    Log Debug Info to Console
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading pending employees...</p>
        </div>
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
