import { Suspense } from "react"
import HRReportsContent from "./hr-reports-content"
import Loading from "./loading"

export const metadata = {
  title: "HR Reports | IPPIS Admin",
  description: "Generate and view HR reports for employee data analysis",
}

export default function HRReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">HR Reports</h1>
      </div>
      <Suspense fallback={<Loading />}>
        <HRReportsContent />
      </Suspense>
    </div>
  )
}
