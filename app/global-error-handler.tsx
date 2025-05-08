"use client"

import { useEffect } from "react"

export default function GlobalErrorHandler() {
  useEffect(() => {
    // Create a global error handler for the entire application
    const originalOnError = window.onerror
    window.onerror = function (message, source, lineno, colno, error) {
      // Check if this is a service worker related error
      if (
        message &&
        typeof message === "string" &&
        (message.includes("ServiceWorker") || message.includes("service worker"))
      ) {
        console.log("Global error handler caught service worker error:", message)
        return true // Prevent default handling
      }

      // Fall back to original handler
      if (originalOnError) {
        return originalOnError.call(this, message, source, lineno, colno, error)
      }
      return false
    }

    return () => {
      // Restore original handler
      window.onerror = originalOnError
    }
  }, [])

  return null
}
