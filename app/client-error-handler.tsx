"use client"

import { useEffect } from "react"

export default function ClientErrorHandler() {
  useEffect(() => {
    // Disable service worker registration again just to be sure
    if (typeof navigator !== "undefined" && navigator.serviceWorker) {
      navigator.serviceWorker.register = () => {
        console.log("Service Worker registration prevented by ClientErrorHandler")
        return Promise.resolve({ scope: "/" })
      }
    }

    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error("Unhandled promise rejection:", event.reason)

      // Prevent the default browser behavior for service worker errors
      if (
        event.reason &&
        (String(event.reason).includes("service") || String(event.reason).includes("ServiceWorker"))
      ) {
        event.preventDefault()
      }
    }

    // Handle runtime errors
    const handleError = (event: ErrorEvent) => {
      console.error("Runtime error caught:", event.error)

      // Prevent the default browser behavior for service worker errors
      if (event.error && (String(event.error).includes("service") || String(event.error).includes("ServiceWorker"))) {
        event.preventDefault()
      }
    }

    // Add event listeners
    window.addEventListener("unhandledrejection", handleUnhandledRejection)
    window.addEventListener("error", handleError)

    // Clean up event listeners on unmount
    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection)
      window.removeEventListener("error", handleError)
    }
  }, [])

  // This component doesn't render anything
  return null
}
