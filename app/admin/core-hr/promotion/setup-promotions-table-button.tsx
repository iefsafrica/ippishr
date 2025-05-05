"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

export function SetupPromotionsTableButton() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSetupTable = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/setup-promotions-table", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to set up promotions table")
      }

      toast({
        title: "Success",
        description: "Promotions table has been set up successfully",
        variant: "success",
      })
    } catch (error) {
      console.error("Error setting up promotions table:", error)
      toast({
        title: "Error",
        description: "Failed to set up promotions table. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleSetupTable} disabled={isLoading} variant="outline" size="sm">
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Setting up...
        </>
      ) : (
        "Setup Promotions Table"
      )}
    </Button>
  )
}
