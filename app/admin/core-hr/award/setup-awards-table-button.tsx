"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Database } from "lucide-react"

export default function SetupAwardsTableButton() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const handleSetupTable = async () => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/admin/setup-awards-table", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to set up awards table")
      }

      toast({
        title: "Success",
        description: "Awards table has been set up successfully.",
      })
    } catch (error) {
      console.error("Error setting up awards table:", error)
      toast({
        title: "Error",
        description: "Failed to set up awards table. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-4">
      <Button variant="outline" size="sm" onClick={handleSetupTable} disabled={isLoading}>
        <Database className="h-4 w-4 mr-2" />
        {isLoading ? "Setting up..." : "Setup Awards Table"}
      </Button>
    </div>
  )
}
