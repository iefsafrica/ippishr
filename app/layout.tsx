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
              // Handle service worker errors
              window.addEventListener('error', function(event) {
                if (event.message && (
                  event.message.includes('service worker') || 
                  event.message.includes('ServiceWorker')
                )) {
                  console.log('Suppressing service worker error:', event.message);
                  event.preventDefault();
                  event.stopPropagation();
                  return true;
                }
              }, true);
              
              // Handle promise rejections
              window.addEventListener('unhandledrejection', function(event) {
                if (event.reason && (
                  String(event.reason).includes('service worker') || 
                  String(event.reason).includes('ServiceWorker')
                )) {
                  console.log('Suppressing service worker promise rejection:', event.reason);
                  event.preventDefault();
                  event.stopPropagation();
                }
              }, true);
              
              // Patch window.v0 initialization if it exists
              var originalV0Init = null;
              Object.defineProperty(window, 'v0', {
                configurable: true,
                set: function(v) {
                  if (v && typeof v === 'object') {
                    // Wrap any initialization methods to catch errors
                    if (typeof v.init === 'function') {
                      originalV0Init = v.init;
                      v.init = function() {
                        try {
                          return originalV0Init.apply(this, arguments);
                        } catch (e) {
                          console.log('Suppressed v0 initialization error:', e);
                          return Promise.resolve();
                        }
                      };
                    }
                  }
                  
                  // Actually set the value
                  delete window.v0;
                  window.v0 = v;
                },
                get: function() {
                  return window.v0;
                }
              });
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
