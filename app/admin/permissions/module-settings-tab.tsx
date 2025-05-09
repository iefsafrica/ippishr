"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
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

export function ModuleSettingsTab() {
  const [moduleSettings, setModuleSettings] = useState<any[]>([])
  const [workflows, setWorkflows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showSettingsDialog, setShowSettingsDialog] = useState(false)
  const [currentModule, setCurrentModule] = useState<any>(null)
  const [currentSettings, setCurrentSettings] = useState<any>({
    requiresApproval: false,
    defaultWorkflowId: null,
  })
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  // Fetch module settings and workflows on component mount
  useEffect(() => {
    fetchModuleSettings()
    fetchWorkflows()
  }, [])

  // Fetch module settings from the API
  const fetchModuleSettings = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/permissions/module-settings")

      if (!response.ok) {
        throw new Error("Failed to fetch module settings")
      }

      const data = await response.json()
      setModuleSettings(data.settings || [])
    } catch (error) {
      console.error("Error fetching module settings:", error)
      toast({
        title: "Error",
        description: "Failed to fetch module settings. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Fetch workflows from the API
  const fetchWorkflows = async () => {
    try {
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
    }
  }

  // Handle updating module settings
  const handleUpdateSettings = async () => {
    if (!currentModule) {
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch("/api/admin/permissions/module-settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          module: currentModule.id,
          requiresApproval: currentSettings.requiresApproval,
          defaultWorkflowId: currentSettings.defaultWorkflowId,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update module settings")
      }

      // Refresh the module settings
      await fetchModuleSettings()

      setShowSettingsDialog(false)
      setCurrentModule(null)

      toast({
        title: "Success",
        description: "Module settings updated successfully.",
      })
    } catch (error) {
      console.error("Error updating module settings:", error)
      toast({
        title: "Error",
        description: "Failed to update module settings. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Get settings for a module
  const getModuleSettings = (moduleId: string) => {
    return (
      moduleSettings.find((setting) => setting.module === moduleId) || {
        requiresApproval: false,
        defaultWorkflowId: null,
      }
    )
  }

  // Get workflow name by ID
  const getWorkflowName = (workflowId: number) => {
    const workflow = workflows.find((w) => w.id === workflowId)
    return workflow ? workflow.name : "None"
  }

  // Get available workflows for a module
  const getAvailableWorkflows = (moduleId: string) => {
    return workflows.filter((workflow) => workflow.module === moduleId || workflow.module === "all")
  }

  // Open settings dialog for a module
  const openSettingsDialog = (module: any) => {
    const settings = getModuleSettings(module.id)
    setCurrentModule(module)
    setCurrentSettings({
      requiresApproval: settings.requiresApproval,
      defaultWorkflowId: settings.defaultWorkflowId,
    })
    setShowSettingsDialog(true)
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Module Settings</CardTitle>
          <CardDescription>Configure approval settings for each module</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading module settings...</span>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Module</TableHead>
                  <TableHead>Requires Approval</TableHead>
                  <TableHead>Default Workflow</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {modules.map((module) => {
                  const settings = getModuleSettings(module.id)

                  return (
                    <TableRow key={module.id}>
                      <TableCell className="font-medium">{module.name}</TableCell>
                      <TableCell>
                        {settings.requiresApproval ? (
                          <span className="text-green-600">Yes</span>
                        ) : (
                          <span className="text-red-600">No</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {settings.defaultWorkflowId ? getWorkflowName(settings.defaultWorkflowId) : "None"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => openSettingsDialog(module)}>
                          Configure
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {currentModule ? `Configure ${currentModule.name} Settings` : "Configure Module Settings"}
            </DialogTitle>
            <DialogDescription>Set approval requirements and default workflow for this module.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="requires-approval" className="text-right">
                Requires Approval
              </Label>
              <Switch
                id="requires-approval"
                checked={currentSettings.requiresApproval}
                onCheckedChange={(checked) => setCurrentSettings({ ...currentSettings, requiresApproval: checked })}
              />
            </div>

            {currentSettings.requiresApproval && currentModule && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="default-workflow" className="text-right col-span-1">
                  Default Workflow
                </Label>
                <div className="col-span-3">
                  <Select
                    value={currentSettings.defaultWorkflowId?.toString() || ""}
                    onValueChange={(value) =>
                      setCurrentSettings({
                        ...currentSettings,
                        defaultWorkflowId: value ? Number.parseInt(value) : null,
                      })
                    }
                  >
                    <SelectTrigger id="default-workflow">
                      <SelectValue placeholder="Select a workflow" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {currentModule &&
                        getAvailableWorkflows(currentModule.id).map((workflow) => (
                          <SelectItem key={workflow.id} value={workflow.id.toString()}>
                            {workflow.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSettingsDialog(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleUpdateSettings} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
