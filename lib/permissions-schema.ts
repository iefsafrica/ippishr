"use server"

import { pgTable, serial, text, integer, boolean, timestamp, unique, pgEnum } from "drizzle-orm/pg-core"
import { pool } from "./db-connection"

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

/**
 * Creates the permissions schema
 */
export async function createPermissionsSchema(): Promise<boolean> {
  const client = await pool.connect()

  try {
    await client.query("BEGIN")

    // Create roles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create modules table
    await client.query(`
      CREATE TABLE IF NOT EXISTS modules (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        requires_approval BOOLEAN DEFAULT FALSE,
        default_workflow_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create permissions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS permissions (
        id SERIAL PRIMARY KEY,
        module_id VARCHAR(50) NOT NULL REFERENCES modules(id),
        action VARCHAR(50) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(module_id, action)
      )
    `)

    // Create role_permissions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS role_permissions (
        role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
        permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (role_id, permission_id)
      )
    `)

    // Create user_roles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_roles (
        user_id INTEGER NOT NULL,
        role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, role_id)
      )
    `)

    // Create workflows table
    await client.query(`
      CREATE TABLE IF NOT EXISTS workflows (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create workflow_steps table
    await client.query(`
      CREATE TABLE IF NOT EXISTS workflow_steps (
        id SERIAL PRIMARY KEY,
        workflow_id INTEGER NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
        step_order INTEGER NOT NULL,
        approver_role VARCHAR(50) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(workflow_id, step_order)
      )
    `)

    // Create approval_requests table
    await client.query(`
      CREATE TABLE IF NOT EXISTS approval_requests (
        id SERIAL PRIMARY KEY,
        module_id VARCHAR(50) NOT NULL REFERENCES modules(id),
        record_id VARCHAR(100) NOT NULL,
        requested_by INTEGER NOT NULL,
        workflow_id INTEGER NOT NULL REFERENCES workflows(id),
        data JSONB,
        status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        UNIQUE(module_id, record_id)
      )
    `)

    // Create approval_steps table
    await client.query(`
      CREATE TABLE IF NOT EXISTS approval_steps (
        id SERIAL PRIMARY KEY,
        request_id INTEGER NOT NULL REFERENCES approval_requests(id) ON DELETE CASCADE,
        step_id INTEGER NOT NULL REFERENCES workflow_steps(id),
        approver_role VARCHAR(50) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
        approved_by INTEGER,
        approved_at TIMESTAMP,
        comments TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await client.query("COMMIT")
    return true
  } catch (error) {
    await client.query("ROLLBACK")
    console.error("Failed to create permissions schema:", error)
    return false
  } finally {
    client.release()
  }
}

/**
 * Seeds the permissions schema with initial data
 */
export async function seedPermissionsData(): Promise<boolean> {
  const client = await pool.connect()

  try {
    await client.query("BEGIN")

    // Insert default roles
    await client.query(`
      INSERT INTO roles (name, description) VALUES
      ('ADMIN', 'Administrator with full access'),
      ('HR_MANAGER', 'HR Manager with access to HR functions'),
      ('FINANCE_MANAGER', 'Finance Manager with access to finance functions'),
      ('EMPLOYEE', 'Regular employee with limited access'),
      ('APPROVER', 'User who can approve requests')
      ON CONFLICT (name) DO NOTHING
    `)

    // Insert modules
    await client.query(`
      INSERT INTO modules (id, name, description, requires_approval) VALUES
      ('PAYROLL', 'Payroll', 'Payroll management', true),
      ('CORE_HR', 'Core HR', 'Core HR functions', true),
      ('PERFORMANCE', 'Performance', 'Performance management', true),
      ('FINANCE', 'Finance', 'Finance management', true),
      ('ASSETS', 'Assets', 'Asset management', true),
      ('FILE_MANAGER', 'File Manager', 'File management', true),
      ('RECRUITMENT', 'Recruitment', 'Recruitment management', true),
      ('EMPLOYEES', 'Employees List', 'Employee management', true),
      ('PENDING_EMPLOYEES', 'Pending Employees', 'Pending employee management', true),
      ('IMPORT_EMPLOYEES', 'Import Employees', 'Import employees', true),
      ('DOCUMENTS', 'Documents', 'Document management', true)
      ON CONFLICT (id) DO NOTHING
    `)

    // Insert permissions
    const modules = [
      "PAYROLL",
      "CORE_HR",
      "PERFORMANCE",
      "FINANCE",
      "ASSETS",
      "FILE_MANAGER",
      "RECRUITMENT",
      "EMPLOYEES",
      "PENDING_EMPLOYEES",
      "IMPORT_EMPLOYEES",
      "DOCUMENTS",
    ]
    const actions = ["VIEW", "CREATE", "EDIT", "DELETE", "APPROVE", "REJECT", "EXPORT", "IMPORT"]

    for (const module of modules) {
      for (const action of actions) {
        await client.query(
          `
          INSERT INTO permissions (module_id, action, description) VALUES
          ($1, $2, $3)
          ON CONFLICT (module_id, action) DO NOTHING
        `,
          [module, action, `Permission to ${action.toLowerCase()} in ${module.replace("_", " ").toLowerCase()}`],
        )
      }
    }

    // Insert default workflow
    await client.query(`
      INSERT INTO workflows (name, description) VALUES
      ('Standard Approval', 'Standard approval workflow with HR Manager and Admin')
      ON CONFLICT (id) DO NOTHING
      RETURNING id
    `)

    // Get the workflow ID
    const workflowResult = await client.query(`
      SELECT id FROM workflows WHERE name = 'Standard Approval'
    `)

    const workflowId = workflowResult.rows[0].id

    // Insert workflow steps
    await client.query(
      `
      INSERT INTO workflow_steps (workflow_id, step_order, approver_role, description) VALUES
      ($1, 1, 'HR_MANAGER', 'HR Manager approval'),
      ($1, 2, 'ADMIN', 'Admin approval')
      ON CONFLICT (workflow_id, step_order) DO NOTHING
    `,
      [workflowId],
    )

    // Update modules with default workflow
    await client.query(
      `
      UPDATE modules SET default_workflow_id = $1
      WHERE requires_approval = true
    `,
      [workflowId],
    )

    // Assign all permissions to ADMIN role
    const adminRoleResult = await client.query(`
      SELECT id FROM roles WHERE name = 'ADMIN'
    `)

    const adminRoleId = adminRoleResult.rows[0].id

    const permissionsResult = await client.query(`
      SELECT id FROM permissions
    `)

    for (const permission of permissionsResult.rows) {
      await client.query(
        `
        INSERT INTO role_permissions (role_id, permission_id) VALUES
        ($1, $2)
        ON CONFLICT (role_id, permission_id) DO NOTHING
      `,
        [adminRoleId, permission.id],
      )
    }

    await client.query("COMMIT")
    return true
  } catch (error) {
    await client.query("ROLLBACK")
    console.error("Failed to seed permissions data:", error)
    return false
  } finally {
    client.release()
  }
}
