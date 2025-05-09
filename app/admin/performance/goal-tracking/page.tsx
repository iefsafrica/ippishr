import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Goal Tracking | IPPIS Admin",
  description: "Track employee performance goals in the IPPIS system",
}

export default function GoalTrackingPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Goal Tracking</h1>
      </div>
      <div className="border rounded-lg p-8 bg-white">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-2">Performance Goal Tracking</h2>
          <p className="text-gray-500 mb-6">Monitor and track the progress of employee performance goals over time.</p>
          <div className="p-6 bg-gray-50 rounded-lg border border-dashed">
            <p>Goal Tracking content will be implemented here.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
