"use client"

import { useState, useEffect } from "react"
import { PendingContent } from "./pending-content"
import { Loader2, AlertCircle, Database } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"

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
  const router = useRouter()
  const { toast } = useToast()

  // Check database connection
  const checkDbConnection = async () => {
    try {
      const response = await fetch("/api/admin/diagnostics/db-connection")
      const data = await response.json()

      if (data.success) {
        setDbConnectionStatus("success")
        return true
      } else {
        setDbConnectionStatus("error")
        setError(`Database connection error: ${data.error}`)
        setErrorDetails(data.details || null)
        return false
      }
    } catch (err) {
      setDbConnectionStatus("error")
      setError("Failed to check database connection")
      setErrorDetails(err instanceof Error ? err.message : String(err))
      return false
    }
  }

  const loadPendingEmployees = async (page = 1, limit = 10, search = "", status = "all") => {
    setLoading(true)
    setError(null)
    setErrorDetails(null)
    setErrorCode(null)

    try {
      // First check database connection
      const dbConnected = await checkDbConnection()
      if (!dbConnected) {
        throw new Error("Database connection failed. Please check your database configuration.")
      }

      // Build query parameters
      const params = new URLSearchParams()
      if (search) params.append("search", search)
      if (status !== "all") params.append("status", status)
      params.append("page", page.toString())
      params.append("limit", limit.toString())

      // Add cache-busting parameter
      params.append("_t", Date.now().toString())

      const response = await fetch(`/api/admin/pending?${params.toString()}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || `Failed to fetch pending employees: ${response.status}`)
      }

      if (data.success) {
        setPendingEmployees(data.data.pendingEmployees)
        setPagination(data.data.pagination)
      } else {
        setErrorCode(data.errorCode || null)
        throw new Error(data.error || "Failed to fetch pending employees")
      }
    } catch (error) {
      console.error("Failed to load pending employees:", error)
      setError(error instanceof Error ? error.message : String(error))
      setErrorDetails(error instanceof Error && error.stack ? error.stack : null)

      toast({
        title: "Error",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      })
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

  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription className="space-y-4">
            <p>{error}</p>
            {errorDetails && (
              <details className="mt-2 text-sm">
                <summary className="font-medium">Error details</summary>
                <pre className="mt-2 whitespace-pre-wrap rounded bg-slate-950 p-4 text-xs text-white">
                  {errorDetails}
                </pre>
              </details>
            )}
          </AlertDescription>
        </Alert>

        <div className="flex flex-col gap-4">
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
                    <div className="mt-4 flex space-x-3">
                      <Button onClick={handleSetupTable} variant="outline" size="sm">
                        Create Table
                      </Button>
                      <Button onClick={() => router.push("/admin/diagnostics")} variant="outline" size="sm">
                        Go to Diagnostics
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button onClick={() => loadPendingEmployees()} variant="outline">
              Try Again
            </Button>
            <Button onClick={checkDbConnection} variant="outline">
              Check Database Connection
            </Button>
            <Button onClick={handleSeedData} variant="outline">
              Seed Test Data
            </Button>
          </div>
        </div>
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
