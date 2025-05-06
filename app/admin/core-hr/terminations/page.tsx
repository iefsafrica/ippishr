import type { Metadata } from "next"
import ClientWrapper from "./client-wrapper"

export const metadata: Metadata = {
  title: "Employee Terminations | IPPIS Admin",
}

export default function TerminationsPage() {
  return (
    <div className="container mx-auto py-6">
      <ClientWrapper />
    </div>
  )
}
