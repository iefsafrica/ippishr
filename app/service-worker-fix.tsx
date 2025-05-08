"use client"

import { useEffect } from "react"

export default function ServiceWorkerFix() {
  useEffect(() => {
    // Only run in browser environment
    if (typeof window !== "undefined" && typeof navigator !== "undefined") {
      // Safely patch service worker registration to prevent errors
      try {
        if (navigator.serviceWorker) {
          const originalRegister = navigator.serviceWorker.register
          navigator.serviceWorker.register = () =>
            new Promise((resolve) => {
              console.log("Service worker registration safely bypassed")
              resolve({ scope: "/" })
            })

          // Clean up any existing service worker registrations
          navigator.serviceWorker
            .getRegistrations()
            .then((registrations) => {
              for (const registration of registrations) {
                registration
                  .unregister()
                  .then(() => {
                    console.log("Service worker unregistered successfully")
                  })
                  .catch(() => {
                    console.log("Failed to unregister service worker")
                  })
              }
            })
            .catch(() => {
              console.log("Failed to get service worker registrations")
            })
        }
      } catch (error) {
        console.log("Error patching service worker:", error)
      }
    }
  }, [])

  return null
}
