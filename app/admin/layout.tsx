import type React from "react"
import type { Metadata } from "next"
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
  // Check if the current URL is the login page
  // This is a client-side check that will be properly handled during rendering
  const isLoginPage =
    typeof window !== "undefined" &&
    (window.location.pathname === "/admin/login" || window.location.pathname === "/admin/forgot-password")

  // If it's the login page, just render the children without the admin layout
  if (isLoginPage) {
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
