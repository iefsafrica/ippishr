import type { Metadata } from "next"
import SetupDatabaseButton from "../components/setup-database-button"

export const metadata: Metadata = {
  title: "Core HR | IPPIS Admin",
  description: "Manage core HR functions",
}

export default function CoreHRPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Core HR Management</h1>
      <SetupDatabaseButton />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Employee Awards</h2>
          <p className="text-gray-600 mb-4">Manage employee awards and recognitions.</p>
          <a href="/admin/core-hr/award" className="text-blue-600 hover:underline">
            Manage Awards →
          </a>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Employee Promotions</h2>
          <p className="text-gray-600 mb-4">Track and manage employee promotions.</p>
          <a href="/admin/core-hr/promotion" className="text-blue-600 hover:underline">
            Manage Promotions →
          </a>
        </div>
      </div>
    </div>
  )
}
