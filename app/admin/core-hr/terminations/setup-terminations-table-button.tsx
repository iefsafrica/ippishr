"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { setupTerminationsTable } from "@/app/admin/actions/setup-terminations-table"
import { useToast } from "@/hooks/use-toast"

export default function SetupTerminationsTableButton() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSetupTable = async () => {
    setIsLoading(true)
    try {
      const result = await setupTerminationsTable()

      if (result.success) {
        toast({
          title: "Success",
          description: result.message,
        })
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error setting up terminations table:", error)
      toast({
        title: "Error",
        description: "Failed to set up terminations table",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleSetupTable} disabled={isLoading} variant="outline" size="sm">
      {isLoading ? "Setting up..." : "Setup Terminations Table"}
    </Button>
  )
}
