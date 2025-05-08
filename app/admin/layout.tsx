import type React from "react"
import type { Metadata } from "next"
import { AuthProvider } from "@/lib/auth-context"
import { AdminSidebar } from "./components/admin-sidebar"
import { AdminHeader } from "./components/admin-header"
import { Suspense } from "react"
import AdminLoading from "./loading"
import GlobalPatch from "./global-patch"
import Script from "next/script"

export const metadata: Metadata = {
  title: "Admin Dashboard | IPPIS Nigeria",
  description: "Administrative dashboard for the Integrated Personnel and Payroll Information System",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Script
        id="disable-service-worker-admin"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            // Immediately disable service worker registration in admin
            if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
              // Replace with no-op function
              navigator.serviceWorker.register = function() {
                console.log('Service Worker registration prevented in admin');
                return Promise.resolve({ scope: '/' });
              };
            }
          `,
        }}
      />
      <div className="min-h-screen bg-gray-50 flex">
        {/* Apply global patches to fix initialization errors */}
        <GlobalPatch />

        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <AdminHeader />
          <main className="flex-1 p-6 overflow-y-auto">
            <Suspense fallback={<AdminLoading />}>{children}</Suspense>
          </main>
        </div>
      </div>
    </AuthProvider>
  )
}
