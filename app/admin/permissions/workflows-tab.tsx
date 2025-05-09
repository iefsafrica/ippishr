"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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

export function WorkflowsTab() {
  const [workflows, setWorkflows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [currentWorkflow, setCurrentWorkflow] = useState<any>(null)
  const [newWorkflow, setNewWorkflow] = useState({
    name: "",
    module: "",
    description: "",
    requiresLevel1: true,
    requiresLevel2: false,
    requiresLevel3: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  // Fetch workflows on component mount
  useEffect(() => {
    fetchWorkflows()
  }, [])

  // Fetch workflows from the API
  const fetchWorkflows = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/permissions/workflows")

      if (!response.ok) {
        throw new Error("Failed to fetch workflows")
      }

      const data = await response.json()
      setWorkflows(data.workflows || [])
    } catch (error) {
      console.error("Error fetching workflows:", error)
      toast({
        title: "Error",
        description: "Failed to fetch workflows. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Handle adding a new workflow
  const handleAddWorkflow = async () => {
    if (!newWorkflow.name || !newWorkflow.module) {
      toast({
        title: "Validation Error",
        description: "Workflow name and module are required.",
        variant: "destructive",
      })
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch("/api/admin/permissions/workflows", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newWorkflow),
      })

      if (!response.ok) {
        throw new Error("Failed to add workflow")
      }

      // Refresh the workflows list
      await fetchWorkflows()

      setShowAddDialog(false)
      setNewWorkflow({
        name: "",
        module: "",
        description: "",
        requiresLevel1: true,
        requiresLevel2: false,
        requiresLevel3: false,
      })

      toast({
        title: "Success",
        description: "Workflow added successfully.",
      })
    } catch (error) {
      console.error("Error adding workflow:", error)
      toast({
        title: "Error",
        description: "Failed to add workflow. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle updating a workflow
  const handleUpdateWorkflow = async () => {
    if (!currentWorkflow || !currentWorkflow.name || !currentWorkflow.module) {
      toast({
        title: "Validation Error",
        description: "Workflow name and module are required.",
        variant: "destructive",
      })
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch(`/api/admin/permissions/workflows/${currentWorkflow.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: currentWorkflow.name,
          module: currentWorkflow.module,
          description: currentWorkflow.description,
          requiresLevel1: currentWorkflow.requiresLevel1,
          requiresLevel2: currentWorkflow.requiresLevel2,
          requiresLevel3: currentWorkflow.requiresLevel3,
          isActive: currentWorkflow.isActive,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update workflow")
      }

      // Refresh the workflows list
      await fetchWorkflows()

      setShowEditDialog(false)
      setCurrentWorkflow(null)

      toast({
        title: "Success",
        description: "Workflow updated successfully.",
      })
    } catch (error) {
      console.error("Error updating workflow:", error)
      toast({
        title: "Error",
        description: "Failed to update workflow. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle deleting a workflow
  const handleDeleteWorkflow = async () => {
    if (!currentWorkflow) {
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch(`/api/admin/permissions/workflows/${currentWorkflow.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete workflow")
      }

      // Refresh the workflows list
      await fetchWorkflows()

      setShowDeleteDialog(false)
      setCurrentWorkflow(null)

      toast({
        title: "Success",
        description: "Workflow deleted successfully.",
      })
    } catch (error) {
      console.error("Error deleting workflow:", error)
      toast({
        title: "Error",
        description: "Failed to delete workflow. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Approval Workflows</CardTitle>
            <CardDescription>Manage approval workflows for different modules</CardDescription>
          </div>
          <Button onClick={() => setShowAddDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Workflow
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading workflows...</span>
            </div>
          ) : workflows.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No workflows found. Click "Add Workflow" to create one.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Module</TableHead>
                  <TableHead>Approval Levels</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workflows.map((workflow) => (
                  <TableRow key={workflow.id}>
                    <TableCell className="font-medium">{workflow.name}</TableCell>
                    <TableCell>{modules.find((m) => m.id === workflow.module)?.name || workflow.module}</TableCell>
                    <TableCell>
                      {workflow.requiresLevel1 ? "Level 1" : ""}
                      {workflow.requiresLevel2 ? (workflow.requiresLevel1 ? ", Level 2" : "Level 2") : ""}
                      {workflow.requiresLevel3
                        ? workflow.requiresLevel1 || workflow.requiresLevel2
                          ? ", Level 3"
                          : "Level 3"
                        : ""}
                    </TableCell>
                    <TableCell>
                      {workflow.isActive ? (
                        <span className="text-green-600">Active</span>
                      ) : (
                        <span className="text-red-600">Inactive</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setCurrentWorkflow(workflow)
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
                            setCurrentWorkflow(workflow)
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

      {/* Add Workflow Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Workflow</DialogTitle>
            <DialogDescription>Create a new approval workflow.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Workflow Name</Label>
              <Input
                id="name"
                value={newWorkflow.name}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
                placeholder="Enter workflow name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="module">Module</Label>
              <Select
                value={newWorkflow.module}
                onValueChange={(value) => setNewWorkflow({ ...newWorkflow, module: value })}
              >
                <SelectTrigger id="module">
                  <SelectValue placeholder="Select module" />
                </SelectTrigger>
                <SelectContent>
                  {modules.map((module) => (
                    <SelectItem key={module.id} value={module.id}>
                      {module.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={newWorkflow.description}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, description: e.target.value })}
                placeholder="Enter workflow description"
              />
            </div>
            <div className="space-y-2">
              <Label>Approval Levels</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="level1"
                    checked={newWorkflow.requiresLevel1}
                    onCheckedChange={(checked) => setNewWorkflow({ ...newWorkflow, requiresLevel1: !!checked })}
                  />
                  <Label htmlFor="level1">Requires Level 1 Approval</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="level2"
                    checked={newWorkflow.requiresLevel2}
                    onCheckedChange={(checked) => setNewWorkflow({ ...newWorkflow, requiresLevel2: !!checked })}
                  />
                  <Label htmlFor="level2">Requires Level 2 Approval</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="level3"
                    checked={newWorkflow.requiresLevel3}
                    onCheckedChange={(checked) => setNewWorkflow({ ...newWorkflow, requiresLevel3: !!checked })}
                  />
                  <Label htmlFor="level3">Requires Level 3 Approval</Label>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddWorkflow} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Workflow
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Workflow Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Workflow</DialogTitle>
            <DialogDescription>Update the workflow settings.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Workflow Name</Label>
              <Input
                id="edit-name"
                value={currentWorkflow?.name || ""}
                onChange={(e) => setCurrentWorkflow({ ...currentWorkflow, name: e.target.value })}
                placeholder="Enter workflow name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-module">Module</Label>
              <Select
                value={currentWorkflow?.module || ""}
                onValueChange={(value) => setCurrentWorkflow({ ...currentWorkflow, module: value })}
              >
                <SelectTrigger id="edit-module">
                  <SelectValue placeholder="Select module" />
                </SelectTrigger>
                <SelectContent>
                  {modules.map((module) => (
                    <SelectItem key={module.id} value={module.id}>
                      {module.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Input
                id="edit-description"
                value={currentWorkflow?.description || ""}
                onChange={(e) => setCurrentWorkflow({ ...currentWorkflow, description: e.target.value })}
                placeholder="Enter workflow description"
              />
            </div>
            <div className="space-y-2">
              <Label>Approval Levels</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-level1"
                    checked={currentWorkflow?.requiresLevel1}
                    onCheckedChange={(checked) => setCurrentWorkflow({ ...currentWorkflow, requiresLevel1: !!checked })}
                  />
                  <Label htmlFor="edit-level1">Requires Level 1 Approval</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-level2"
                    checked={currentWorkflow?.requiresLevel2}
                    onCheckedChange={(checked) => setCurrentWorkflow({ ...currentWorkflow, requiresLevel2: !!checked })}
                  />
                  <Label htmlFor="edit-level2">Requires Level 2 Approval</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-level3"
                    checked={currentWorkflow?.requiresLevel3}
                    onCheckedChange={(checked) => setCurrentWorkflow({ ...currentWorkflow, requiresLevel3: !!checked })}
                  />
                  <Label htmlFor="edit-level3">Requires Level 3 Approval</Label>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="edit-active"
                checked={currentWorkflow?.isActive}
                onCheckedChange={(checked) => setCurrentWorkflow({ ...currentWorkflow, isActive: !!checked })}
              />
              <Label htmlFor="edit-active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateWorkflow} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Workflow
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Workflow Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Workflow</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the workflow "{currentWorkflow?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteWorkflow} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
