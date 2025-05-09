"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Loader2, Search, UserCog } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export function UserRolesTab() {
  const [users, setUsers] = useState<any[]>([])
  const [roles, setRoles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showRolesDialog, setShowRolesDialog] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [userRoles, setUserRoles] = useState<number[]>([])
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  // Fetch users and roles on component mount
  useEffect(() => {
    fetchUsers()
    fetchRoles()
  }, [])

  // Fetch users from the API
  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/users")

      if (!response.ok) {
        throw new Error("Failed to fetch users")
      }

      const data = await response.json()
      setUsers(data.users || [])
    } catch (error) {
      console.error("Error fetching users:", error)
      toast({
        title: "Error",
        description: "Failed to fetch users. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Fetch roles from the API
  const fetchRoles = async () => {
    try {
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
    }
  }

  // Fetch roles for a user
  const fetchUserRoles = async (userId: number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/permissions/user-roles?userId=${userId}`)

      if (!response.ok) {
        throw new Error("Failed to fetch user roles")
      }

      const data = await response.json()

      // Extract role IDs
      const roleIds = (data.roles || []).map((role: any) => role.roleId)
      setUserRoles(roleIds)
    } catch (error) {
      console.error("Error fetching user roles:", error)
      toast({
        title: "Error",
        description: "Failed to fetch user roles. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Handle updating user roles
  const handleUpdateUserRoles = async () => {
    if (!currentUser) {
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch("/api/admin/permissions/user-roles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: currentUser.id,
          roleIds: userRoles,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update user roles")
      }

      setShowRolesDialog(false)
      setCurrentUser(null)

      toast({
        title: "Success",
        description: "User roles updated successfully.",
      })
    } catch (error) {
      console.error("Error updating user roles:", error)
      toast({
        title: "Error",
        description: "Failed to update user roles. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle role checkbox change
  const handleRoleChange = (roleId: number, checked: boolean) => {
    if (checked) {
      setUserRoles((prev) => [...prev, roleId])
    } else {
      setUserRoles((prev) => prev.filter((id) => id !== roleId))
    }
  }

  // Filter users based on search term
  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>User Roles</CardTitle>
          <CardDescription>Assign roles to users</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search users..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading users...</span>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No users found.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name || "—"}</TableCell>
                    <TableCell>{user.email || "—"}</TableCell>
                    <TableCell>{user.username || "—"}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setCurrentUser(user)
                          fetchUserRoles(user.id)
                          setShowRolesDialog(true)
                        }}
                      >
                        <UserCog className="mr-2 h-4 w-4" />
                        Manage Roles
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* User Roles Dialog */}
      <Dialog open={showRolesDialog} onOpenChange={setShowRolesDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Roles for {currentUser?.name || currentUser?.username}</DialogTitle>
            <DialogDescription>Assign roles to this user.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {roles.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">No roles available.</div>
            ) : (
              <div className="space-y-4">
                {roles.map((role) => (
                  <div key={role.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`role-${role.id}`}
                      checked={userRoles.includes(role.id)}
                      onCheckedChange={(checked) => handleRoleChange(role.id, !!checked)}
                      disabled={!role.isActive}
                    />
                    <Label htmlFor={`role-${role.id}`} className={!role.isActive ? "text-muted-foreground" : ""}>
                      {role.name}
                      {!role.isActive && " (Inactive)"}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRolesDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateUserRoles} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Roles
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
