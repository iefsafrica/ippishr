"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/use-toast"

export default function SetupEmployeeIdButton() {
  const [isLoading, setIsLoading] = useState(false)

  const handleSetup = async () => {
    try {
      setIsLoading(true)

      const response = await fetch("/api/admin/setup-employee-id", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Add authorization header if needed
        },
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || "Failed to set up employee ID generation")
      }

      toast({
        title: "Success",
        description: "Employee ID generation setup completed successfully",
      })
    } catch (error) {
      console.error("Error setting up employee ID generation:", error)
      toast({
        title: "Error",
        description: error.message || "An error occurred while setting up employee ID generation",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleSetup} disabled={isLoading} variant="outline" className="w-full md:w-auto">
      {isLoading ? "Setting up..." : "Setup Employee ID Generation"}
    </Button>
  )
}
