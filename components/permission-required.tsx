"use client"

import type { ReactNode } from "react"
import { useHasPermission } from "@/hooks/use-permissions"

interface PermissionRequiredProps {
  module: string
  requiredLevel: string
  children: ReactNode
  fallback?: ReactNode
}

export function PermissionRequired({ module, requiredLevel, children, fallback = null }: PermissionRequiredProps) {
  const { hasPermission, loading } = useHasPermission(module, requiredLevel)

  if (loading) {
    return null // Or a loading indicator
  }

  if (!hasPermission) {
    return fallback
  }

  return <>{children}</>
}
