"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { setupAwardsTable } from "../../actions/setup-awards-table"

export default function SetupAwardsTableButton() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSetupTable = async () => {
    setIsLoading(true)

    try {
      // Call the server action directly - no token needed in client code
      const result = await setupAwardsTable()

      if (!result.success) {
        throw new Error(result.error || "Failed to setup awards table")
      }

      toast({
        title: "Success",
        description: "Awards table has been successfully set up.",
      })
    } catch (error) {
      console.error("Error setting up awards table:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to setup awards table. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-4">
      <Button onClick={handleSetupTable} disabled={isLoading}>
        {isLoading ? "Setting up..." : "Setup Awards Table"}
      </Button>
      <p className="text-sm text-muted-foreground mt-2">
        Click this button to create the awards table in the database if it doesn't exist.
      </p>
    </div>
  )
}
