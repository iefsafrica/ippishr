"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import AdminLoading from "./loading"
import { useAuth } from "@/lib/auth-context"

export default function AdminClientWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Only redirect if we've finished loading and there's no user
    if (!loading && !user) {
      router.push("/admin/login")
    }
  }, [user, loading, router])

  if (loading) {
    return <AdminLoading />
  }

  if (!user) {
    return null // Will redirect in the useEffect
  }

  return <>{children}</>
}
