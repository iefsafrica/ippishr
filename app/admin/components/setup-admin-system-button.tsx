"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

export function SetupAdminSystemButton() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSetup = async () => {
    try {
      setIsLoading(true)

      // Call the API to run the setup script
      const response = await fetch("/api/admin/setup-admin-system", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to set up admin system")
      }

      const data = await response.json()

      toast({
        title: "Success",
        description: data.message || "Admin system set up successfully",
        variant: "default",
      })
    } catch (error) {
      console.error("Error setting up admin system:", error)

      toast({
        title: "Error",
        description: "Failed to set up admin system. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleSetup} disabled={isLoading} className="bg-[#008751] hover:bg-[#006b3f] text-white">
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Setting up...
        </>
      ) : (
        "Set Up Admin System"
      )}
    </Button>
  )
}
