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
          id="disable-service-worker"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              // Immediately disable service worker registration
              if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
                // Store original method
                navigator._serviceWorkerRegister = navigator.serviceWorker.register;
                
                // Replace with no-op function
                navigator.serviceWorker.register = function() {
                  console.log('Service Worker registration prevented');
                  return Promise.resolve({ scope: '/' });
                };
                
                // Also try to unregister any existing service workers
                if (navigator.serviceWorker.getRegistrations) {
                  navigator.serviceWorker.getRegistrations().then(function(registrations) {
                    for(let registration of registrations) {
                      registration.unregister();
                      console.log('Service Worker unregistered');
                    }
                  });
                }
                
                // Prevent further modifications
                Object.freeze(navigator.serviceWorker);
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
