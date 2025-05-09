"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import AdminSidebar from "./components/admin-sidebar"
import AdminHeader from "./components/admin-header"
import { Toaster } from "@/components/ui/toaster"
import ClientInitializer from "./client-initializer"
import GlobalPatch from "./global-patch"
import HeadScript from "./head-script"

// Auth pages that should not show the admin layout
const authPages = ["/admin/login", "/admin/forgot-password"]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAuthPage = authPages.includes(pathname)

  return (
    <>
      <HeadScript />
      <GlobalPatch />
      <ClientInitializer />
      <div className="min-h-screen bg-gray-50">
        {isAuthPage ? (
          <>{children}</>
        ) : (
          <div className="flex h-screen overflow-hidden">
            <AdminSidebar />
            <div className="flex flex-col flex-1 overflow-x-hidden">
              <AdminHeader />
              <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">{children}</main>
            </div>
          </div>
        )}
      </div>
      <Toaster />
    </>
  )
}
