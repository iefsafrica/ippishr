import type { Metadata } from "next"
import ClientWrapper from "./client-wrapper"
import { SetupPromotionsTableButton } from "./setup-promotions-table-button"

export const metadata: Metadata = {
  title: "Employee Promotions | IPPIS Admin",
  description: "Manage employee promotions and career advancement records",
}

export default function PromotionsPage() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Employee Promotions</h1>
        <SetupPromotionsTableButton />
      </div>
      <ClientWrapper />
    </div>
  )
}
