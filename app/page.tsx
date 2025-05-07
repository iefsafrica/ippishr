"use client"

import AdminSidebar from "./admin/components/admin-sidebar"

export default function Page() {
  return (
    <div className="flex h-screen">
      <AdminSidebar />
      <main className="lg:pl-64 flex-1">
        <div className="p-4">
          <h1 className="text-2xl font-bold mb-4">Welcome to the Admin Dashboard</h1>
          <p>This is the main content area.</p>
        </div>
      </main>
    </div>
  )
}
