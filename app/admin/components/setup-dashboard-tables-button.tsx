"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/use-toast"
import { Database } from "lucide-react"

export function SetupDashboardTablesButton() {
  const [isLoading, setIsLoading] = useState(false)

  const setupTables = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/setup-dashboard-tables", {
        method: "POST",
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Dashboard tables have been set up successfully.",
        })
      } else {
        throw new Error(data.message || "Failed to set up dashboard tables")
      }
    } catch (error) {
      console.error("Error setting up dashboard tables:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to set up dashboard tables",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={setupTables} disabled={isLoading}>
      {isLoading ? (
        <>
          <span className="mr-2 h-4 w-4 animate-spin">⏳</span>
          Setting up...
        </>
      ) : (
        <>
          <Database className="mr-2 h-4 w-4" />
          Setup Tables
        </>
      )}
    </Button>
  )
}
