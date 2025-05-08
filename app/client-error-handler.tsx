"use client"

import { useEffect } from "react"

export default function ClientErrorHandler() {
  useEffect(() => {
    // Patch Promise.prototype.catch to handle service worker errors
    const originalCatch = Promise.prototype.catch
    Promise.prototype.catch = function (onRejected) {
      const wrappedOnRejected = (reason: any) => {
        // Check if this is a service worker error
        if (
          reason &&
          (reason.name === "InvalidStateError" ||
            (typeof reason.message === "string" &&
              (reason.message.includes("ServiceWorker") || reason.message.includes("service worker"))))
        ) {
          console.log("Caught service worker error in catch:", reason)
          // Return a mock registration object for service worker errors
          return { scope: "/", active: null, installing: null, waiting: null }
        }
        // Otherwise, call the original handler
        return onRejected(reason)
      }

      return originalCatch.call(this, wrappedOnRejected)
    }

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
        event.preventDefault()
        event.stopPropagation()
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
        event.preventDefault()
        event.stopPropagation()
      }
    }

    // Add event listeners with capture to intercept events before they bubble
    window.addEventListener("unhandledrejection", handleUnhandledRejection, true)
    window.addEventListener("error", handleError, true)

    // Clean up event listeners and patches on unmount
    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection, true)
      window.removeEventListener("error", handleError, true)
      Promise.prototype.catch = originalCatch
    }
  }, [])

  // This component doesn't render anything
  return null
}
