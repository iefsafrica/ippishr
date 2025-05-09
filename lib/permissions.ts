"use client"

import { useEffect } from "react"

import { useState } from "react"

import { db } from "@/lib/db"
import { type moduleEnum, type permissionLevelEnum, rolePermissions, userRoles } from "@/lib/permissions-schema"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"

// Define the Permission type
export type Permission = {
  module: (typeof moduleEnum.enumValues)[number]
  level: (typeof permissionLevelEnum.enumValues)[number]
}

// Define the module type
export type Module = (typeof moduleEnum.enumValues)[number]

// Define the permission level type
export type PermissionLevel = (typeof permissionLevelEnum.enumValues)[number]

// Function to check if a user has permission for a module
export async function hasPermission(userId: number, module: Module, requiredLevel: PermissionLevel): Promise<boolean> {
  try {
    // Get the user's roles
    const userRolesList = await db.select().from(userRoles).where({ userId })

    if (userRolesList.length === 0) {
      return false
    }

    // Get the role IDs
    const roleIds = userRolesList.map((ur) => ur.roleId)

    // Get the permissions for these roles
    const permissions = await db
      .select()
      .from(rolePermissions)
      .where({ module })
      .where((sql) => sql.inArray("role_id", roleIds))

    if (permissions.length === 0) {
      return false
    }

    // Check if any of the permissions meet the required level
    const permissionLevels = {
      no_access: 0,
      view_only: 1,
      edit: 2,
      approve_level_1: 3,
      approve_level_2: 4,
      approve_level_3: 5,
      full_access: 6,
    }

    const requiredLevelValue = permissionLevels[requiredLevel]

    return permissions.some((permission) => {
      const permissionLevelValue = permissionLevels[permission.permissionLevel]
      return permissionLevelValue >= requiredLevelValue
    })
  } catch (error) {
    console.error("Error checking permission:", error)
    return false
  }
}

// Function to get all permissions for a user
export async function getUserPermissions(userId: number): Promise<Permission[]> {
  try {
    // Get the user's roles
    const userRolesList = await db.select().from(userRoles).where({ userId })

    if (userRolesList.length === 0) {
      return []
    }

    // Get the role IDs
    const roleIds = userRolesList.map((ur) => ur.roleId)

    // Get the permissions for these roles
    const permissions = await db
      .select()
      .from(rolePermissions)
      .where((sql) => sql.inArray("role_id", roleIds))

    // Create a map to store the highest permission level for each module
    const modulePermissions = new Map<Module, PermissionLevel>()

    // Define the permission level hierarchy
    const permissionLevels = {
      no_access: 0,
      view_only: 1,
      edit: 2,
      approve_level_1: 3,
      approve_level_2: 4,
      approve_level_3: 5,
      full_access: 6,
    }

    // Process each permission
    permissions.forEach((permission) => {
      const module = permission.module
      const level = permission.permissionLevel

      // If the module is not in the map, or the current level is higher, update it
      if (
        !modulePermissions.has(module) ||
        permissionLevels[level] > permissionLevels[modulePermissions.get(module)!]
      ) {
        modulePermissions.set(module, level)
      }
    })

    // Convert the map to an array of Permission objects
    return Array.from(modulePermissions.entries()).map(([module, level]) => ({
      module,
      level,
    }))
  } catch (error) {
    console.error("Error getting user permissions:", error)
    return []
  }
}

// Middleware function to check permission
export async function withPermission(handler: Function, module: Module, requiredLevel: PermissionLevel) {
  return async (req: Request) => {
    try {
      // Get the current session
      const session = await getServerSession(authOptions)

      if (!session || !session.user || !session.user.id) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 })
      }

      const userId = Number.parseInt(session.user.id as string)

      // Check if the user has the required permission
      const hasAccess = await hasPermission(userId, module, requiredLevel)

      if (!hasAccess) {
        return new Response(JSON.stringify({ error: "Insufficient permissions" }), { status: 403 })
      }

      // If the user has permission, call the handler
      return handler(req, session.user)
    } catch (error) {
      console.error("Error in permission middleware:", error)
      return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 })
    }
  }
}

// React hook for checking permissions on the client side
export function usePermission(module: Module, requiredLevel: PermissionLevel) {
  const [hasPermission, setHasPermission] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkPermission = async () => {
      try {
        const response = await fetch(`/api/permissions/check?module=${module}&level=${requiredLevel}`)
        const data = await response.json()
        setHasPermission(data.hasPermission)
      } catch (error) {
        console.error("Error checking permission:", error)
        setHasPermission(false)
      } finally {
        setLoading(false)
      }
    }

    checkPermission()
  }, [module, requiredLevel])

  return { hasPermission, loading }
}
