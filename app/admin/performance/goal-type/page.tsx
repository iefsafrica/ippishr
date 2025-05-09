import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Goal Type | IPPIS Admin",
  description: "Manage performance goal types in the IPPIS system",
}

export default function GoalTypePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Goal Types</h1>
      </div>
      <div className="border rounded-lg p-8 bg-white">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-2">Goal Type Management</h2>
          <p className="text-gray-500 mb-6">
            This section allows you to create and manage different types of performance goals for employees.
          </p>
          <div className="p-6 bg-gray-50 rounded-lg border border-dashed">
            <p>Goal Type content will be implemented here.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
