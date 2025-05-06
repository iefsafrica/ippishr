"use client"

import { useEffect, useState } from "react"
import TerminationsContent from "./terminations-content"
import { useToast } from "@/hooks/use-toast"

export default function ClientWrapper() {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const checkDatabaseConnection = async () => {
      try {
        const response = await fetch("/api/admin/db-health")
        const data = await response.json()

        if (!data.success) {
          setError("Database connection error. Please check your configuration.")
          toast({
            title: "Database Error",
            description: "Could not connect to the database",
            variant: "destructive",
          })
        }
      } catch (err) {
        console.error("Error checking database connection:", err)
        setError("Failed to check database connection")
        toast({
          title: "Error",
          description: "Failed to check database connection",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    checkDatabaseConnection()
  }, [toast])

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-[60vh]">Loading...</div>
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
        <p className="text-gray-600">{error}</p>
      </div>
    )
  }

  return <TerminationsContent />
}
