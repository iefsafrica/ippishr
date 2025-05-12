"use client"

import { usePathname } from "next/navigation"
import type React from "react"
import { AuthProvider } from "@/lib/auth-context"
import { AdminSidebar } from "./components/admin-sidebar"
import { AdminHeader } from "./components/admin-header"
import { Suspense } from "react"
import AdminLoading from "./loading"
import GlobalPatch from "./global-patch"
import { Toaster } from "@/components/ui/toaster"
import Head from "next/head"
import { useMobile } from "@/hooks/use-mobile"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { isSidebarOpen } = useMobile()

  // Check if the current URL is an auth page
  const isAuthPage =
    pathname === "/admin/login" || pathname === "/admin/forgot-password" || pathname?.includes("(auth)") || false

  // If it's an auth page, just render the children without the admin layout
  if (isAuthPage) {
    return (
      <>
        <Head>
          <link rel="icon" href="/favicon.ico" sizes="any" />
          <link rel="apple-touch-icon" href="/apple-icon.png" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        </Head>
        <GlobalPatch />
        {children}
        <Toaster />
      </>
    )
  }

  // Otherwise, render the full admin layout with sidebar
  return (
    <AuthProvider>
      <Head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      </Head>
      <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
        {/* Apply global patches to fix initialization errors */}
        <GlobalPatch />

        <AdminSidebar />
        <div
          className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? "md:ml-[260px]" : "md:ml-[70px]"}`}
        >
          <AdminHeader />
          <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-y-auto">
            <Suspense fallback={<AdminLoading />}>{children}</Suspense>
          </main>
        </div>
      </div>
      <Toaster />
    </AuthProvider>
  )
}
