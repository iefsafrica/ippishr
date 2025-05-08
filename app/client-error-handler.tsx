"use client"

import { useEffect } from "react"

export default function ClientErrorHandler() {
  useEffect(() => {
    // Handle service worker errors
    const handleServiceWorkerError = (error: any) => {
      if (
        error &&
        typeof error.message === "string" &&
        (error.message.includes("ServiceWorker") || error.message.includes("service worker"))
      ) {
        console.log("Client error handler caught service worker error:", error)
        return true // Prevent default handling
      }
      return false
    }

    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (handleServiceWorkerError(event.reason)) {
        event.preventDefault()
      }
    }

    // Handle runtime errors
    const handleError = (event: ErrorEvent) => {
      if (handleServiceWorkerError(event.error)) {
        event.preventDefault()
      }
    }

    // Add event listeners with capture to intercept events before they bubble
    window.addEventListener("unhandledrejection", handleUnhandledRejection, true)
    window.addEventListener("error", handleError, true)

    // Clean up event listeners on unmount
    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection, true)
      window.removeEventListener("error", handleError, true)
    }
  }, [])

  // This component doesn't render anything
  return null
}
