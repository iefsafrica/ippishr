"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RolesTab } from "./roles-tab"
import { WorkflowsTab } from "./workflows-tab"
import { ModuleSettingsTab } from "./module-settings-tab"
import { UserRolesTab } from "./user-roles-tab"

export function PermissionsContent() {
  const [activeTab, setActiveTab] = useState("roles")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Permissions Management</h1>
        <p className="text-muted-foreground">Manage roles, permissions, and approval workflows for IPPIS modules</p>
      </div>

      <Tabs defaultValue="roles" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
          <TabsTrigger value="user-roles">User Roles</TabsTrigger>
          <TabsTrigger value="workflows">Approval Workflows</TabsTrigger>
          <TabsTrigger value="module-settings">Module Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="space-y-4">
          <RolesTab />
        </TabsContent>

        <TabsContent value="user-roles" className="space-y-4">
          <UserRolesTab />
        </TabsContent>

        <TabsContent value="workflows" className="space-y-4">
          <WorkflowsTab />
        </TabsContent>

        <TabsContent value="module-settings" className="space-y-4">
          <ModuleSettingsTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
