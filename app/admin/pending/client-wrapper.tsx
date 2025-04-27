"use client"

import { useState, useEffect } from "react"
import { PendingContent } from "./pending-content"
import { Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export default function ClientWrapper() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pendingEmployees, setPendingEmployees] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const router = useRouter()

  const loadPendingEmployees = async (page = 1, limit = 10, search = "", status = "all") => {
    setLoading(true)
    setError(null)
    try {
      // Build query parameters
      const params = new URLSearchParams()
      if (search) params.append("search", search)
      if (status !== "all") params.append("status", status)
      params.append("page", page.toString())
      params.append("limit", limit.toString())

      const response = await fetch(`/api/admin/pending?${params.toString()}`)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `Failed to fetch pending employees: ${response.status}`)
      }

      const data = await response.json()

      if (data.success) {
        setPendingEmployees(data.data.pendingEmployees)
        setPagination(data.data.pagination)
      } else {
        throw new Error(data.error || "Failed to fetch pending employees")
      }
    } catch (error) {
      console.error("Failed to load pending employees:", error)
      setError(error instanceof Error ? error.message : String(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPendingEmployees()
  }, [])

  if (error) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription className="flex flex-col gap-4">
          <p>{error}</p>
          {error.includes("table does not exist") && (
            <Button onClick={() => router.push("/admin/diagnostics")}>Go to diagnostics page</Button>
          )}
          <Button variant="outline" onClick={() => loadPendingEmployees()}>
            Try Again
          </Button>
        </AlertDescription>
      </Alert>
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
