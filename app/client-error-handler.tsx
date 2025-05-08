"use client"

import { useEffect } from "react"

export default function ClientErrorHandler() {
  useEffect(() => {
    // Create a global error boundary for the client
    const handleGlobalError = (event: ErrorEvent) => {
      // Log all errors for debugging
      console.log("[ErrorHandler] Caught error:", event.error || event.message)

      // Only prevent default for service worker errors
      if (
        event.error &&
        (event.error.name === "InvalidStateError" ||
          (typeof event.error.message === "string" &&
            (event.error.message.includes("ServiceWorker") || event.error.message.includes("service worker"))))
      ) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      // Log all rejections for debugging
      console.log("[ErrorHandler] Caught rejection:", event.reason)

      // Only prevent default for service worker errors
      if (
        event.reason &&
        (event.reason.name === "InvalidStateError" ||
          (typeof event.reason.message === "string" &&
            (event.reason.message.includes("ServiceWorker") || event.reason.message.includes("service worker"))))
      ) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    // Add event listeners with capture to intercept events before they bubble
    window.addEventListener("error", handleGlobalError, true)
    window.addEventListener("unhandledrejection", handleUnhandledRejection, true)

    // Clean up event listeners on unmount
    return () => {
      window.removeEventListener("error", handleGlobalError, true)
      window.removeEventListener("unhandledrejection", handleUnhandledRejection, true)
    }
  }, [])

  // This component doesn't render anything
  return null
}
