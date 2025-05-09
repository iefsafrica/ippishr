import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Performance Indicators | IPPIS Admin",
  description: "Manage key performance indicators in the IPPIS system",
}

export default function IndicatorPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Performance Indicators</h1>
      </div>
      <div className="border rounded-lg p-8 bg-white">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-2">Key Performance Indicators</h2>
          <p className="text-gray-500 mb-6">
            Define and manage key performance indicators (KPIs) used to evaluate employee performance.
          </p>
          <div className="p-6 bg-gray-50 rounded-lg border border-dashed">
            <p>Performance Indicators content will be implemented here.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
