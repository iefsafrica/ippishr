"use client"

import { useEffect } from "react"
// Import the utility functions
import {
  unregisterAllServiceWorkers,
  patchServiceWorkerAPI,
  blockServiceWorkerMessages,
} from "../disable-service-workers"

export default function ServiceWorkerBlocker() {
  // Update the useEffect to use these functions
  useEffect(() => {
    // This runs in the client after hydration
    if (typeof window !== "undefined") {
      // Unregister all service workers
      unregisterAllServiceWorkers()

      // Patch the service worker API
      patchServiceWorkerAPI()

      // Block service worker messages
      blockServiceWorkerMessages()

      // Make a request to the clear-service-workers API endpoint
      fetch("/api/clear-service-workers").catch(() => {
        // Silently fail if the request fails
      })
    }
  }, [])

  return null
}
