"use client"

import { useEffect, useState } from "react"
import PendingContent from "./pending-content"
import { Skeleton } from "@/components/ui/skeleton"

export default function ClientWrapper() {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Check if the pending_employees table exists
    const checkTable = async () => {
      try {
        const response = await fetch("/api/admin/diagnostics/tables")
        const data = await response.json()

        if (data.success) {
          const hasPendingTable = data.tables.some(
            (table: { table_name: string }) => table.table_name === "pending_employees",
          )

          if (!hasPendingTable) {
            setError("The pending_employees table does not exist. Please set it up in the diagnostics page.")
          }
        }
      } catch (err) {
        console.error("Error checking tables:", err)
      } finally {
        setIsLoading(false)
      }
    }

    checkTable()
  }, [])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-[250px]" />
        <Skeleton className="h-4 w-[300px]" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-4 border border-red-200">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
              <p className="mt-2">
                <a href="/admin/diagnostics" className="font-medium text-red-700 underline hover:text-red-600">
                  Go to diagnostics page
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return <PendingContent />
}
