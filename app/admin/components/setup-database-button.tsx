"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { setupDatabase } from "../actions/setup-database"

export default function SetupDatabaseButton() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSetupDatabase = async () => {
    setIsLoading(true)

    try {
      // Call the server action directly - no token needed in client code
      const result = await setupDatabase()

      if (!result.success) {
        throw new Error(result.error || "Failed to setup database")
      }

      toast({
        title: "Success",
        description: "Database has been successfully set up.",
      })
    } catch (error) {
      console.error("Error setting up database:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to setup database. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-4">
      <Button onClick={handleSetupDatabase} disabled={isLoading}>
        {isLoading ? "Setting up..." : "Setup Database"}
      </Button>
      <p className="text-sm text-muted-foreground mt-2">
        Click this button to create all required database tables if they don't exist.
      </p>
    </div>
  )
}
