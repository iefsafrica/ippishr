"use client"

import { useEffect, useState } from "react"

// Define the Permission type
export type Permission = {
  module: string
  level: string
}

// Hook to get all permissions for the current user
export function useUserPermissions() {
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/permissions/user")

        if (!response.ok) {
          throw new Error("Failed to fetch permissions")
        }

        const data = await response.json()
        setPermissions(data.permissions || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
        console.error("Error fetching permissions:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchPermissions()
  }, [])

  return { permissions, loading, error }
}

// Hook to check if the user has a specific permission
export function useHasPermission(module: string, requiredLevel: string) {
  const [hasPermission, setHasPermission] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkPermission = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/permissions/check?module=${module}&level=${requiredLevel}`)

        if (!response.ok) {
          throw new Error("Failed to check permission")
        }

        const data = await response.json()
        setHasPermission(data.hasPermission || false)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
        console.error("Error checking permission:", err)
      } finally {
        setLoading(false)
      }
    }

    checkPermission()
  }, [module, requiredLevel])

  return { hasPermission, loading, error }
}
