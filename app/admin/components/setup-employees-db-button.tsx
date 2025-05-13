"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

export function SetupEmployeesButton() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSetup = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/initialize-employees-db", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ seedSampleData: true }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to initialize employees database")
      }

      const data = await response.json()
      toast({
        title: "Success",
        description: data.message || "Employees database initialized successfully",
      })

      // Reload the page to show the changes
      window.location.reload()
    } catch (error) {
      console.error("Failed to initialize employees database:", error)
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to initialize employees database. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleSetup} disabled={isLoading} className="bg-green-700 hover:bg-green-800">
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Initialize Database
    </Button>
  )
}
