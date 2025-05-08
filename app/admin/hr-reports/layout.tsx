import type React from "react"
import type { Metadata } from "next"
import { Suspense } from "react"
import Loading from "./loading"

export const metadata: Metadata = {
  title: "HR Reports | IPPIS Admin",
  description: "Generate and view HR reports for employee data analysis",
}

export default function HRReportsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">HR Reports</h1>
      </div>
      <div className="border rounded-lg overflow-hidden">
        <div className="bg-white p-6">
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </div>
      </div>
    </div>
  )
}
