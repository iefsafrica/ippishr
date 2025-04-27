"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

export function SetupDashboardTablesButton() {
  const [loading, setLoading] = useState(false)

  const handleSetupTables = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/setup-dashboard-tables", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error(`Failed to set up tables: ${response.status}`)
      }

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Success",
          description: "Dashboard tables set up successfully. Please refresh the page.",
          duration: 5000,
        })

        // Reload the page after a short delay
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        throw new Error(data.message || "Unknown error")
      }
    } catch (error) {
      console.error("Error setting up tables:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to set up dashboard tables",
        duration: 5000,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleSetupTables} disabled={loading}>
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Setting up tables...
        </>
      ) : (
        "Setup Dashboard Tables"
      )}
    </Button>
  )
}
