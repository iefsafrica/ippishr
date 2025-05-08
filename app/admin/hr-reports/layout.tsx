import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "HR Reports | IPPIS Admin",
  description: "Generate and view HR reports for employee data analysis",
}

export default function HRReportsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <div className="space-y-6">{children}</div>
}
