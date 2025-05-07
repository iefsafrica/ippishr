import AdminSidebar from "./admin/components/admin-sidebar"

export default function Page() {
  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 p-4">
        {/* Your page content goes here */}
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p>Welcome to the admin dashboard.</p>
      </div>
    </div>
  )
}
