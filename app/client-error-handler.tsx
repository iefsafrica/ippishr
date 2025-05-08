"use client"

import { useEffect } from "react"

export default function ClientErrorHandler() {
  useEffect(() => {
    // Handle global errors
    const originalOnError = window.onerror
    window.onerror = (message, source, lineno, colno, error) => {
      // Log the error but prevent it from breaking the app
      console.error("Caught global error:", { message, source, lineno, colno, error })

      // Specifically handle service worker errors
      if (message && (message.toString().includes("service worker") || message.toString().includes("ServiceWorker"))) {
        console.log("Suppressing service worker error")
        return true // Prevents the error from propagating
      }

      // Call the original handler if it exists
      if (originalOnError) {
        return originalOnError(message, source, lineno, colno, error)
      }

      return false
    }

    // Handle unhandled promise rejections
    const originalOnUnhandledRejection = window.onunhandledrejection
    window.onunhandledrejection = (event) => {
      // Log the rejection but prevent it from breaking the app
      console.error("Caught unhandled promise rejection:", event.reason)

      // Specifically handle service worker related rejections
      if (
        event.reason &&
        (event.reason.toString().includes("service worker") || event.reason.toString().includes("ServiceWorker"))
      ) {
        console.log("Suppressing service worker promise rejection")
        event.preventDefault()
        return
      }

      // Call the original handler if it exists
      if (originalOnUnhandledRejection) {
        originalOnUnhandledRejection(event)
      }
    }

    return () => {
      // Restore original handlers on cleanup
      window.onerror = originalOnError
      window.onunhandledrejection = originalOnUnhandledRejection
    }
  }, [])

  return null
}
