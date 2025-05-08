"use client"

import { useEffect } from "react"

export default function ClientErrorHandler() {
  useEffect(() => {
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason

      // Check if this is a service worker error
      if (
        reason &&
        (reason.name === "InvalidStateError" ||
          (typeof reason.message === "string" &&
            (reason.message.includes("ServiceWorker") || reason.message.includes("service worker"))))
      ) {
        console.log("Client error handler caught service worker rejection:", reason)
        // Don't prevent default for v0 errors
        if (!reason.message?.includes("Failed to initialize v0")) {
          event.preventDefault()
        }
      }
    }

    // Handle runtime errors
    const handleError = (event: ErrorEvent) => {
      const error = event.error

      // Check if this is a service worker error
      if (
        error &&
        (error.name === "InvalidStateError" ||
          (typeof error.message === "string" &&
            (error.message.includes("ServiceWorker") || error.message.includes("service worker"))))
      ) {
        console.log("Client error handler caught service worker error:", error)
        // Don't prevent default for v0 errors
        if (!error.message?.includes("Failed to initialize v0")) {
          event.preventDefault()
        }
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
