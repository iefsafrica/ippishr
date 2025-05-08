import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import ClientErrorHandler from "./client-error-handler"
import Image from "next/image"
import ServiceWorkerBlocker from "./service-worker-blocker"
import GlobalErrorHandler from "./global-error-handler"
import Script from "next/script"

// Optimize font loading with display swap
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  preload: true,
  variable: "--font-inter",
})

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
  // Add a meta tag to disable service workers
  other: {
    serviceworker: "false",
  },
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        {/* Preconnect to domains for faster loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Disable service workers immediately */}
        <Script id="disable-sw" strategy="beforeInteractive">{`
          (function() {
            // Disable service workers immediately
            if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
              // Replace serviceWorker with a dummy object
              navigator.serviceWorker = {
                register: function() { return Promise.resolve({ scope: '/' }); },
                getRegistration: function() { return Promise.resolve(null); },
                getRegistrations: function() { return Promise.resolve([]); },
                ready: Promise.resolve({ scope: '/' }),
                controller: null,
                addEventListener: function() {},
                removeEventListener: function() {}
              };
              
              // Prevent any service worker messages
              window.addEventListener('message', function(event) {
                if (event.data && (
                  event.data.type === 'SKIP_WAITING' || 
                  event.data.type === 'WAITING_SKIP' ||
                  (typeof event.data === 'object' && event.data.source === 'service-worker')
                )) {
                  event.stopImmediatePropagation();
                }
              }, true);
            }
          })();
        `}</Script>
      </head>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <ServiceWorkerBlocker />
          <GlobalErrorHandler />
          <ClientErrorHandler />
          {children}
          <footer className="bg-white border-t border-gray-200 py-4">
            <div className="container mx-auto flex items-center justify-center">
              <Image src="/images/ippis-logo.jpeg" alt="IPPIS Logo" width={60} height={60} className="mr-3" priority />
              <p className="text-sm text-gray-600">© {new Date().getFullYear()} IPPIS Nigeria. All rights reserved.</p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  )
}
