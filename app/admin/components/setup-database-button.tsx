"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Database } from "lucide-react"

export function SetupDatabaseButton() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSetupDatabase = async () => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/admin/db-setup", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to set up database tables")
      }

      toast({
        title: "Success",
        description: "Database tables have been set up successfully.",
      })
    } catch (error) {
      console.error("Error setting up database tables:", error)
      toast({
        title: "Error",
        description: "Failed to set up database tables. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-4">
      <Button variant="outline" size="sm" onClick={handleSetupDatabase} disabled={isLoading}>
        <Database className="h-4 w-4 mr-2" />
        {isLoading ? "Setting up..." : "Setup Database Tables"}
      </Button>
    </div>
  )
}
