import type React from "react"
import type { Metadata } from "next"
import { headers } from "next/headers"
import { AuthProvider } from "@/lib/auth-context"
import { AdminSidebar } from "./components/admin-sidebar"
import { AdminHeader } from "./components/admin-header"
import { Suspense } from "react"
import AdminLoading from "./loading"
import GlobalPatch from "./global-patch"

export const metadata: Metadata = {
  title: "Admin Dashboard | IPPIS Nigeria",
  description: "Administrative dashboard for the Integrated Personnel and Payroll Information System",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Get the current pathname from headers
  const headersList = headers()
  const pathname = headersList.get("x-pathname") || ""

  // Check if the current URL is an auth page
  const isAuthPage = pathname.includes("/admin/login") || pathname.includes("/admin/forgot-password")

  // If it's an auth page, don't show the admin layout
  if (isAuthPage) {
    return <>{children}</>
  }

  // Otherwise, render the full admin layout with sidebar
  return (
    <AuthProvider>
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
