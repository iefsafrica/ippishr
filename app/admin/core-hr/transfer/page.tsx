import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Employee Transfers | IPPIS Admin",
}

export default function TransferPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Employee Transfers</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">Manage employee department and location transfers.</p>
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-amber-700">This feature is coming soon.</p>
        </div>
      </div>
    </div>
  )
}
