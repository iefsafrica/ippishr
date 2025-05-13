"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { AuthProvider } from "@/lib/auth-context"
import { AdminSidebar } from "./components/admin-sidebar"
import { AdminHeader } from "./components/admin-header"
import { Suspense } from "react"
import AdminLoading from "./loading"
import GlobalPatch from "./global-patch"
import { Toaster } from "@/components/ui/toaster"
import { MobileProvider } from "@/hooks/use-mobile"

export default function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  const pathname = usePathname()

  // Check if the current URL is an auth page
  const isAuthPage =
    pathname === "/admin/login" || pathname === "/admin/forgot-password" || pathname?.includes("(auth)") || false

  // If it's an auth page, just render the children without the admin layout
  if (isAuthPage) {
    return (
      <>
        <GlobalPatch />
        {children}
        <Toaster />
      </>
    )
  }

  // Otherwise, render the full admin layout with sidebar
  return (
    <AuthProvider>
      <MobileProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
          {/* Apply global patches to fix initialization errors */}
          <GlobalPatch />

          <AdminSidebar />
          <div className="flex-1 flex flex-col transition-all duration-300">
            <AdminHeader />
            <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-y-auto">
              <Suspense fallback={<AdminLoading />}>{children}</Suspense>
            </main>
          </div>
        </div>
        <Toaster />
      </MobileProvider>
    </AuthProvider>
  )
}
