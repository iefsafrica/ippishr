import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import ClientErrorHandler from "./client-error-handler"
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
          id="service-worker-error-handler"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              // CRITICAL: Patch Promise to catch service worker registration errors
              (function() {
                // Store original Promise constructor
                var OriginalPromise = window.Promise;
                
                // Create a patched Promise constructor
                function PatchedPromise(executor) {
                  // Wrap the executor function to catch service worker errors
                  var wrappedExecutor = function(resolve, reject) {
                    // Create wrapped reject function that catches service worker errors
                    var wrappedReject = function(reason) {
                      if (reason instanceof Error && 
                          (reason.name === 'InvalidStateError' || reason.message.includes('ServiceWorker'))) {
                        console.log('Caught service worker error in Promise:', reason);
                        // Resolve with a dummy registration instead of rejecting
                        resolve({ scope: '/', active: null, installing: null, waiting: null });
                      } else {
                        // Normal rejection for other errors
                        reject(reason);
                      }
                    };
                    
                    try {
                      // Call original executor with wrapped reject
                      executor(resolve, wrappedReject);
                    } catch (e) {
                      wrappedReject(e);
                    }
                  };
                  
                  // Create new promise with wrapped executor
                  return new OriginalPromise(wrappedExecutor);
                }
                
                // Copy prototype and properties from original Promise
                PatchedPromise.prototype = OriginalPromise.prototype;
                PatchedPromise.all = OriginalPromise.all;
                PatchedPromise.race = OriginalPromise.race;
                PatchedPromise.resolve = OriginalPromise.resolve;
                PatchedPromise.reject = OriginalPromise.reject;
                
                // Replace global Promise with patched version
                window.Promise = PatchedPromise;
                
                // Also add global unhandled rejection handler as backup
                window.addEventListener('unhandledrejection', function(event) {
                  if (event.reason && 
                      ((event.reason.name === 'InvalidStateError') || 
                       (typeof event.reason.message === 'string' && 
                        (event.reason.message.includes('ServiceWorker') || 
                         event.reason.message.includes('service worker'))))) {
                    console.log('Global handler caught unhandled service worker rejection:', event.reason);
                    event.preventDefault();
                    event.stopPropagation();
                  }
                }, true);
              })();
              
              // Patch navigator.serviceWorker to handle errors
              if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
                var originalRegister = navigator.serviceWorker.register;
                
                // We can't replace the function directly, but we can try to monkey patch it
                try {
                  navigator.serviceWorker.register = function() {
                    return originalRegister.apply(this, arguments)
                      .catch(function(error) {
                        if (error.name === 'InvalidStateError' || 
                            (error.message && error.message.includes('ServiceWorker'))) {
                          console.log('Caught service worker registration error:', error);
                          // Return a mock registration object instead of rejecting
                          return { scope: '/', active: null, installing: null, waiting: null };
                        }
                        throw error; // Re-throw other errors
                      });
                  };
                } catch (e) {
                  console.log('Could not patch serviceWorker.register, using fallback error handling');
                }
              }
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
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
