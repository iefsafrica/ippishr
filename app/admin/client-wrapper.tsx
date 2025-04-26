"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AdminLoading from "./loading"

export default function AdminClientWrapper({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Check if user is authenticated
    const checkAuth = () => {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("ippis_token="))
        ?.split("=")[1]

      if (!token) {
        router.push("/auth/login")
        setIsAuthenticated(false)
        return
      }

      setIsAuthenticated(true)
    }

    checkAuth()
  }, [router])

  if (isAuthenticated === null) {
    return <AdminLoading />
  }

  if (isAuthenticated === false) {
    return null
  }

  return <>{children}</>
}
