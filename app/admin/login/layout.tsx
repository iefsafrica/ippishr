import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Admin Authentication | IPPIS",
  description: "Authentication for the IPPIS Admin Portal",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
      {children}
    </div>
  )
}
