import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Performance Appraisal | IPPIS Admin",
  description: "Manage employee performance appraisals in the IPPIS system",
}

export default function AppraisalPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Performance Appraisals</h1>
      </div>
      <div className="border rounded-lg p-8 bg-white">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-2">Employee Performance Appraisals</h2>
          <p className="text-gray-500 mb-6">Conduct and manage periodic performance appraisals for employees.</p>
          <div className="p-6 bg-gray-50 rounded-lg border border-dashed">
            <p>Performance Appraisal content will be implemented here.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
