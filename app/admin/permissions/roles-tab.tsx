"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Loader2, Plus, Pencil, Trash } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

// Define the module types
const modules = [
  { id: "payroll", name: "Payroll" },
  { id: "core_hr", name: "Core HR" },
  { id: "performance", name: "Performance" },
  { id: "finance", name: "Finance" },
  { id: "assets", name: "Assets" },
  { id: "file_manager", name: "File Manager" },
  { id: "recruitment", name: "Recruitment" },
  { id: "employees_list", name: "Employees List" },
  { id: "pending_employees", name: "Pending Employees" },
  { id: "import_employees", name: "Import Employees" },
  { id: "documents", name: "Documents" },
]

// Define the permission levels
const permissionLevels = [
  { id: "no_access", name: "No Access" },
  { id: "view_only", name: "View Only" },
  { id: "edit", name: "Edit" },
  { id: "approve_level_1", name: "Approve (Level 1)" },
  { id: "approve_level_2", name: "Approve (Level 2)" },
  { id: "approve_level_3", name: "Approve (Level 3)" },
  { id: "full_access", name: "Full Access" },
]

export function RolesTab() {
  const [roles, setRoles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showPermissionsDialog, setShowPermissionsDialog] = useState(false)
  const [currentRole, setCurrentRole] = useState<any>(null)
  const [newRole, setNewRole] = useState({ name: "", description: "" })
  const [rolePermissions, setRolePermissions] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  // Fetch roles on component mount
  useEffect(() => {
    fetchRoles()
  }, [])

  // Fetch roles from the API
  const fetchRoles = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/permissions/roles")

      if (!response.ok) {
        throw new Error("Failed to fetch roles")
      }

      const data = await response.json()
      setRoles(data.roles || [])
    } catch (error) {
      console.error("Error fetching roles:", error)
      toast({
        title: "Error",
        description: "Failed to fetch roles. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Fetch permissions for a role
  const fetchRolePermissions = async (roleId: number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/permissions/role-permissions?roleId=${roleId}`)

      if (!response.ok) {
        throw new Error("Failed to fetch role permissions")
      }

      const data = await response.json()

      // Initialize permissions for all modules
      const initialPermissions = modules.map((module) => ({
        module: module.id,
        permissionLevel: "no_access",
      }))

      // Update with actual permissions
      const permissions = data.permissions || []

      permissions.forEach((perm: any) => {
        const index = initialPermissions.findIndex((p) => p.module === perm.module)

        if (index !== -1) {
          initialPermissions[index].permissionLevel = perm.permissionLevel
        }
      })

      setRolePermissions(initialPermissions)
    } catch (error) {
      console.error("Error fetching role permissions:", error)
      toast({
        title: "Error",
        description: "Failed to fetch role permissions. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Handle adding a new role
  const handleAddRole = async () => {
    if (!newRole.name) {
      toast({
        title: "Validation Error",
        description: "Role name is required.",
        variant: "destructive",
      })
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch("/api/admin/permissions/roles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newRole),
      })

      if (!response.ok) {
        throw new Error("Failed to add role")
      }

      // Refresh the roles list
      await fetchRoles()

      setShowAddDialog(false)
      setNewRole({ name: "", description: "" })

      toast({
        title: "Success",
        description: "Role added successfully.",
      })
    } catch (error) {
      console.error("Error adding role:", error)
      toast({
        title: "Error",
        description: "Failed to add role. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle updating a role
  const handleUpdateRole = async () => {
    if (!currentRole || !currentRole.name) {
      toast({
        title: "Validation Error",
        description: "Role name is required.",
        variant: "destructive",
      })
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch(`/api/admin/permissions/roles/${currentRole.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: currentRole.name,
          description: currentRole.description,
          isActive: currentRole.isActive,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update role")
      }

      // Refresh the roles list
      await fetchRoles()

      setShowEditDialog(false)
      setCurrentRole(null)

      toast({
        title: "Success",
        description: "Role updated successfully.",
      })
    } catch (error) {
      console.error("Error updating role:", error)
      toast({
        title: "Error",
        description: "Failed to update role. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle deleting a role
  const handleDeleteRole = async () => {
    if (!currentRole) {
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch(`/api/admin/permissions/roles/${currentRole.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete role")
      }

      // Refresh the roles list
      await fetchRoles()

      setShowDeleteDialog(false)
      setCurrentRole(null)

      toast({
        title: "Success",
        description: "Role deleted successfully.",
      })
    } catch (error) {
      console.error("Error deleting role:", error)
      toast({
        title: "Error",
        description: "Failed to delete role. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle updating role permissions
  const handleUpdatePermissions = async () => {
    if (!currentRole) {
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch("/api/admin/permissions/role-permissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roleId: currentRole.id,
          permissions: rolePermissions,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update permissions")
      }

      setShowPermissionsDialog(false)
      setCurrentRole(null)

      toast({
        title: "Success",
        description: "Permissions updated successfully.",
      })
    } catch (error) {
      console.error("Error updating permissions:", error)
      toast({
        title: "Error",
        description: "Failed to update permissions. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle permission level change
  const handlePermissionChange = (moduleId: string, level: string) => {
    setRolePermissions((prev) =>
      prev.map((perm) => (perm.module === moduleId ? { ...perm, permissionLevel: level } : perm)),
    )
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Roles</CardTitle>
            <CardDescription>Manage roles and their permissions</CardDescription>
          </div>
          <Button onClick={() => setShowAddDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Role
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading roles...</span>
            </div>
          ) : roles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No roles found. Click "Add Role" to create one.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="font-medium">{role.name}</TableCell>
                    <TableCell>{role.description || "—"}</TableCell>
                    <TableCell>
                      {role.isActive ? (
                        <span className="text-green-600">Active</span>
                      ) : (
                        <span className="text-red-600">Inactive</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setCurrentRole(role)
                            fetchRolePermissions(role.id)
                            setShowPermissionsDialog(true)
                          }}
                        >
                          Permissions
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setCurrentRole(role)
                            setShowEditDialog(true)
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600"
                          onClick={() => {
                            setCurrentRole(role)
                            setShowDeleteDialog(true)
                          }}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Role Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Role</DialogTitle>
            <DialogDescription>Create a new role with a name and description.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Role Name</Label>
              <Input
                id="name"
                value={newRole.name}
                onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                placeholder="Enter role name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={newRole.description}
                onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                placeholder="Enter role description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddRole} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
            <DialogDescription>Update the role's name and description.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Role Name</Label>
              <Input
                id="edit-name"
                value={currentRole?.name || ""}
                onChange={(e) => setCurrentRole({ ...currentRole, name: e.target.value })}
                placeholder="Enter role name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Input
                id="edit-description"
                value={currentRole?.description || ""}
                onChange={(e) => setCurrentRole({ ...currentRole, description: e.target.value })}
                placeholder="Enter role description"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="edit-active"
                checked={currentRole?.isActive}
                onCheckedChange={(checked) => setCurrentRole({ ...currentRole, isActive: checked })}
              />
              <Label htmlFor="edit-active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateRole} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Role Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Role</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the role "{currentRole?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteRole} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Permissions Dialog */}
      <Dialog open={showPermissionsDialog} onOpenChange={setShowPermissionsDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Permissions for {currentRole?.name}</DialogTitle>
            <DialogDescription>Set permission levels for each module.</DialogDescription>
          </DialogHeader>
          <div className="py-4 max-h-[60vh] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Module</TableHead>
                  <TableHead>Permission Level</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {modules.map((module) => {
                  const permission = rolePermissions.find((p) => p.module === module.id)
                  const level = permission ? permission.permissionLevel : "no_access"

                  return (
                    <TableRow key={module.id}>
                      <TableCell className="font-medium">{module.name}</TableCell>
                      <TableCell>
                        <select
                          value={level}
                          onChange={(e) => handlePermissionChange(module.id, e.target.value)}
                          className="w-full p-2 border rounded-md"
                        >
                          {permissionLevels.map((level) => (
                            <option key={level.id} value={level.id}>
                              {level.name}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPermissionsDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdatePermissions} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Permissions
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
