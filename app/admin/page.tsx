import { Suspense } from "react"
import AdminClientWrapper from "./client-wrapper"
import DashboardContent from "./dashboard-content"
import AdminLoading from "./loading"

export default function AdminDashboardPage() {
  return (
    <AdminClientWrapper>
      <Suspense fallback={<AdminLoading />}>
        <DashboardContent />
      </Suspense>
    </AdminClientWrapper>
  )
}
