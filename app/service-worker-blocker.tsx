"use client"

import { useEffect } from "react"

export default function ServiceWorkerBlocker() {
  useEffect(() => {
    // This runs in the client after hydration
    if (typeof window !== "undefined" && typeof navigator !== "undefined") {
      try {
        // Immediately unregister any existing service workers
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
          navigator.serviceWorker
            .getRegistrations()
            .then((registrations) => {
              for (const registration of registrations) {
                registration.unregister().catch(() => {
                  // Silently continue if unregister fails
                })
              }
            })
            .catch(() => {
              // Silently continue if getting registrations fails
            })
        }

        // Create a completely mocked serviceWorker object
        const mockServiceWorker = {
          register: () => {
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

        // Replace the serviceWorker object with our mock
        if (navigator.serviceWorker) {
          Object.defineProperty(navigator, "serviceWorker", {
            value: mockServiceWorker,
            writable: false,
            configurable: true,
          })
        }

        // Prevent any service worker registration attempts
        const originalRegister = window.navigator.serviceWorker?.register
        if (originalRegister) {
          window.navigator.serviceWorker.register = function mockRegister() {
            return Promise.resolve({
              scope: "/",
              unregister: () => Promise.resolve(true),
              update: () => Promise.resolve(),
              addEventListener: () => {},
              removeEventListener: () => {},
            })
          }
        }

        // Prevent service worker message events
        window.addEventListener(
          "message",
          (event) => {
            if (
              event.data &&
              (event.data.type === "SKIP_WAITING" ||
                event.data.type === "WAITING_SKIP" ||
                (typeof event.data === "object" && "source" in event.data && event.data.source === "service-worker"))
            ) {
              event.stopImmediatePropagation()
            }
          },
          true,
        )
      } catch (e) {
        // Silently continue if our prevention fails
      }
    }
  }, [])

  return null
}
