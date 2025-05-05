import type { Metadata } from "next"
import ClientWrapper from "./client-wrapper"
import SetupAwardsTableButton from "./setup-awards-table-button"

export const metadata: Metadata = {
  title: "Employee Awards | IPPIS Admin",
  description: "Manage employee awards and recognitions",
}

export default function AwardPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Employee Awards</h1>
      <SetupAwardsTableButton />
      <ClientWrapper />
    </div>
  )
}
