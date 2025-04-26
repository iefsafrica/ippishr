"use client"

import { useState, useEffect } from "react"
import HelpContent from "./help-content"
import { Loader2 } from "lucide-react"

export default function HelpClientWrapper() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Initialize any required data or services
    const init = async () => {
      try {
        // Any initialization logic here
        setIsLoading(false)
      } catch (error) {
        console.error("Error initializing help page:", error)
        setIsLoading(false)
      }
    }

    init()
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
          <p className="mt-2 text-muted-foreground">Loading help content...</p>
        </div>
      </div>
    )
  }

  return <HelpContent />
}
