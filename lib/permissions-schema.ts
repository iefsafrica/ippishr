import { pgTable, serial, text, integer, boolean, timestamp, unique, pgEnum } from "drizzle-orm/pg-core"

// Define the module enum
export const moduleEnum = pgEnum("module_type", [
  "payroll",
  "core_hr",
  "performance",
  "finance",
  "assets",
  "file_manager",
  "recruitment",
  "employees_list",
  "pending_employees",
  "import_employees",
  "documents",
])

// Define the permission level enum
export const permissionLevelEnum = pgEnum("permission_level", [
  "no_access",
  "view_only",
  "edit",
  "approve_level_1",
  "approve_level_2",
  "approve_level_3",
  "full_access",
])

// Define the role table
export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

// Define the role permissions table
export const rolePermissions = pgTable(
  "role_permissions",
  {
    id: serial("id").primaryKey(),
    roleId: integer("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    module: moduleEnum("module").notNull(),
    permissionLevel: permissionLevelEnum("permission_level").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => {
    return {
      roleModuleUnique: unique().on(table.roleId, table.module),
    }
  },
)

// Define the user roles table
export const userRoles = pgTable(
  "user_roles",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull(),
    roleId: integer("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => {
    return {
      userRoleUnique: unique().on(table.userId, table.roleId),
    }
  },
)

// Define the approval workflow table
export const approvalWorkflows = pgTable("approval_workflows", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  module: moduleEnum("module").notNull(),
  description: text("description"),
  requiresLevel1: boolean("requires_level_1").notNull().default(true),
  requiresLevel2: boolean("requires_level_2").notNull().default(false),
  requiresLevel3: boolean("requires_level_3").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

// Define the approval status enum
export const approvalStatusEnum = pgEnum("approval_status", [
  "pending",
  "approved_level_1",
  "approved_level_2",
  "approved_level_3",
  "rejected",
  "completed",
])

// Define the approval requests table
export const approvalRequests = pgTable("approval_requests", {
  id: serial("id").primaryKey(),
  workflowId: integer("workflow_id")
    .notNull()
    .references(() => approvalWorkflows.id),
  module: moduleEnum("module").notNull(),
  recordId: text("record_id").notNull(), // ID of the record being approved
  requesterId: integer("requester_id").notNull(), // User ID of the requester
  status: approvalStatusEnum("status").notNull().default("pending"),
  level1ApproverId: integer("level_1_approver_id"),
  level1ApprovalDate: timestamp("level_1_approval_date"),
  level2ApproverId: integer("level_2_approver_id"),
  level2ApprovalDate: timestamp("level_2_approval_date"),
  level3ApproverId: integer("level_3_approver_id"),
  level3ApprovalDate: timestamp("level_3_approval_date"),
  rejectedBy: integer("rejected_by"),
  rejectionDate: timestamp("rejection_date"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

// Define the approval comments table
export const approvalComments = pgTable("approval_comments", {
  id: serial("id").primaryKey(),
  approvalRequestId: integer("approval_request_id")
    .notNull()
    .references(() => approvalRequests.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull(),
  comment: text("comment").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

// Define the module settings table
export const moduleSettings = pgTable("module_settings", {
  id: serial("id").primaryKey(),
  module: moduleEnum("module").notNull().unique(),
  requiresApproval: boolean("requires_approval").notNull().default(false),
  defaultWorkflowId: integer("default_workflow_id").references(() => approvalWorkflows.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})
