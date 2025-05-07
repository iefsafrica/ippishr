import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Employee Complaints | IPPIS Admin",
}

export default function ComplaintsPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Employee Complaints</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">Manage and resolve employee complaints and grievances.</p>
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-amber-700">This feature is coming soon.</p>
        </div>
      </div>
    </div>
  )
}
