"use client"

import dynamic from "next/dynamic"
import { Suspense, useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"

// Use dynamic import with ssr: false to prevent server-side rendering
const EmployeesContent = dynamic(() => import("./employees-content"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[50vh] w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  ),
})

export default function EmployeesClientWrapper() {
  const [isInitializing, setIsInitializing] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [shouldRefresh, setShouldRefresh] = useState(false)
  const { toast } = useToast()

  const handleInitializeDatabase = async (seedSampleData = true) => {
    setIsInitializing(true)
    try {
      const response = await fetch("/api/admin/initialize-employees-db", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ seedSampleData }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to initialize database")
      }

      const data = await response.json()
      toast({
        title: "Success",
        description: data.message || "Database initialized successfully",
      })
      setIsInitialized(true)
      setShouldRefresh(true)
    } catch (error) {
      console.error("Failed to initialize database:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to initialize database. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsInitializing(false)
    }
  }

  return (
    <div className="space-y-4">
      {!isInitialized && (
        <div className="flex justify-end">
          <Button
            onClick={() => handleInitializeDatabase(true)}
            disabled={isInitializing}
            className="bg-green-700 hover:bg-green-800"
          >
            {isInitializing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Initialize Database
          </Button>
        </div>
      )}
      <Suspense
        fallback={
          <div className="flex h-[50vh] w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        }
      >
        <EmployeesContent key={shouldRefresh ? "refreshed" : "initial"} />
      </Suspense>
    </div>
  )
}
