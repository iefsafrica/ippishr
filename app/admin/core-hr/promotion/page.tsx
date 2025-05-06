import type { Metadata } from "next"
import SetupDatabaseButton from "../../components/setup-database-button"

export const metadata: Metadata = {
  title: "Employee Promotions | IPPIS Admin",
  description: "Manage employee promotions",
}

export default function PromotionPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Employee Promotions</h1>
      <SetupDatabaseButton />
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">Coming Soon</h2>
        <p className="text-gray-600">
          The promotions management interface is currently under development. Please check back later.
        </p>
      </div>
    </div>
  )
}
