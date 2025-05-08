import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import ClientErrorHandler from "./client-error-handler"
import ServiceWorkerBlocker from "./service-worker-blocker"
import Image from "next/image"
import Script from "next/script"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: {
    template: "%s | IPPIS Nigeria",
    default: "IPPIS - Integrated Personnel and Payroll Information System",
  },
  description: "The official website of Nigeria's Integrated Personnel and Payroll Information System (IPPIS)",
  keywords: ["IPPIS", "Nigeria", "payroll", "government", "personnel management", "civil service"],
  authors: [{ name: "Federal Government of Nigeria" }],
  creator: "Federal Government of Nigeria",
  publisher: "Federal Government of Nigeria",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="service-worker-blocker"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              // Completely disable service worker functionality
              (function() {
                // Create a mock service worker container
                var mockServiceWorkerContainer = {
                  // Mock register function that always resolves successfully
                  register: function() {
                    console.log('[ServiceWorker] Registration bypassed');
                    return Promise.resolve({
                      scope: '/',
                      active: null,
                      installing: null,
                      waiting: null,
                      unregister: function() { return Promise.resolve(true); },
                      update: function() { return Promise.resolve(); },
                      addEventListener: function() {},
                      removeEventListener: function() {}
                    });
                  },
                  
                  // Mock other methods
                  getRegistration: function() {
                    return Promise.resolve(null);
                  },
                  
                  getRegistrations: function() {
                    return Promise.resolve([]);
                  },
                  
                  startMessages: function() {},
                  
                  // Add event listener methods that do nothing
                  addEventListener: function() {},
                  removeEventListener: function() {},
                  
                  // Make sure controller is null
                  controller: null,
                  
                  ready: Promise.resolve({
                    scope: '/',
                    active: null,
                    installing: null,
                    waiting: null,
                    unregister: function() { return Promise.resolve(true); },
                    update: function() { return Promise.resolve(); }
                  })
                };
                
                // Replace the real serviceWorker with our mock if it exists
                if (typeof navigator !== 'undefined') {
                  try {
                    // First try to unregister any existing service workers
                    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
                      navigator.serviceWorker.getRegistrations().then(function(registrations) {
                        for (var i = 0; i < registrations.length; i++) {
                          registrations[i].unregister().then(function() {
                            console.log('[ServiceWorker] Unregistered successfully');
                          }).catch(function() {
                            console.log('[ServiceWorker] Failed to unregister, but continuing');
                          });
                        }
                      }).catch(function() {
                        console.log('[ServiceWorker] Failed to get registrations, but continuing');
                      });
                    }
                    
                    // Then replace the serviceWorker object
                    Object.defineProperty(navigator, 'serviceWorker', {
                      get: function() {
                        return mockServiceWorkerContainer;
                      },
                      configurable: true
                    });
                    
                    console.log('[ServiceWorker] Successfully disabled service worker functionality');
                  } catch (e) {
                    console.log('[ServiceWorker] Error while disabling:', e);
                  }
                }
                
                // Also handle any unhandled promise rejections related to service workers
                window.addEventListener('unhandledrejection', function(event) {
                  if (event.reason && 
                      (event.reason.name === 'InvalidStateError' || 
                       (typeof event.reason.message === 'string' && 
                        (event.reason.message.includes('ServiceWorker') || 
                         event.reason.message.includes('service worker'))))) {
                    console.log('[ServiceWorker] Caught unhandled rejection:', event.reason);
                    event.preventDefault();
                    event.stopPropagation();
                    return true;
                  }
                }, true);
                
                // Handle any errors related to service workers
                window.addEventListener('error', function(event) {
                  if (event.error && 
                      (event.error.name === 'InvalidStateError' || 
                       (typeof event.error.message === 'string' && 
                        (event.error.message.includes('ServiceWorker') || 
                         event.error.message.includes('service worker'))))) {
                    console.log('[ServiceWorker] Caught error event:', event.error);
                    event.preventDefault();
                    event.stopPropagation();
                    return true;
                  }
                }, true);
              })();
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <ServiceWorkerBlocker />
          <ClientErrorHandler />
          {children}
          <footer className="bg-white border-t border-gray-200 py-4">
            <div className="container mx-auto flex items-center justify-center">
              <Image src="/images/ippis-logo.jpeg" alt="IPPIS Logo" width={60} height={60} className="mr-3" />
              <p className="text-sm text-gray-600">© {new Date().getFullYear()} IPPIS Nigeria. All rights reserved.</p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  )
}
