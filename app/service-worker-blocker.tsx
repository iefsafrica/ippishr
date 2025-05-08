"use client"

import { useEffect } from "react"

export default function ServiceWorkerBlocker() {
  useEffect(() => {
    // This runs in the client after hydration
    if (typeof navigator !== "undefined" && navigator.serviceWorker) {
      try {
        // Create a completely mocked serviceWorker object
        const mockServiceWorker = {
          register: () => {
            console.log("[ServiceWorker] Client registration bypassed")
            return Promise.resolve({
              scope: "/",
              active: null,
              installing: null,
              waiting: null,
              unregister: () => Promise.resolve(true),
              update: () => Promise.resolve(),
              addEventListener: () => {},
              removeEventListener: () => {},
            })
          },
          getRegistration: () => Promise.resolve(null),
          getRegistrations: () => Promise.resolve([]),
          startMessages: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          controller: null,
          ready: Promise.resolve({
            scope: "/",
            active: null,
            installing: null,
            waiting: null,
            unregister: () => Promise.resolve(true),
            update: () => Promise.resolve(),
          }),
        }

        // Unregister any existing service workers
        if (navigator.serviceWorker.getRegistrations) {
          navigator.serviceWorker
            .getRegistrations()
            .then((registrations) => {
              for (const registration of registrations) {
                registration
                  .unregister()
                  .then(() => console.log("[ServiceWorker] Unregistered successfully"))
                  .catch(() => console.log("[ServiceWorker] Failed to unregister, but continuing"))
              }
            })
            .catch(() => console.log("[ServiceWorker] Failed to get registrations, but continuing"))
        }

        // Replace the serviceWorker object with our mock
        // This is a more aggressive approach that completely replaces the object
        Object.defineProperty(navigator, "serviceWorker", {
          value: mockServiceWorker,
          writable: false,
          configurable: true,
        })

        console.log("[ServiceWorker] Successfully disabled service worker functionality in client")
      } catch (e) {
        console.log("[ServiceWorker] Error while disabling in client:", e)
      }
    }

    // Add a global error handler for any service worker related errors that might still occur
    const handleServiceWorkerError = (event: Event) => {
      const error = (event as ErrorEvent).error || (event as PromiseRejectionEvent).reason

      if (
        error &&
        (error.name === "InvalidStateError" ||
          (typeof error.message === "string" &&
            (error.message.includes("ServiceWorker") || error.message.includes("service worker"))))
      ) {
        console.log("[ServiceWorker] Caught error in client handler:", error)
        event.preventDefault()
        event.stopPropagation()
        return true
      }
    }

    window.addEventListener("error", handleServiceWorkerError, true)
    window.addEventListener("unhandledrejection", handleServiceWorkerError, true)

    return () => {
      window.removeEventListener("error", handleServiceWorkerError, true)
      window.removeEventListener("unhandledrejection", handleServiceWorkerError, true)
    }
  }, [])

  return null
}
