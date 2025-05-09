"use server"

import { pool } from "./db-connection"
import type { approvalStatusEnum } from "@/lib/permissions-schema"

// Define the approval request type
export type ApprovalRequest = {
  id: number
  workflowId: number
  module: string
  recordId: string
  requesterId: number
  status: (typeof approvalStatusEnum.enumValues)[number]
  level1ApproverId?: number
  level1ApprovalDate?: Date
  level2ApproverId?: number
  level2ApprovalDate?: Date
  level3ApproverId?: number
  level3ApprovalDate?: Date
  rejectedBy?: number
  rejectionDate?: Date
  rejectionReason?: string
  createdAt: Date
  updatedAt: Date
}

// Function to create a new approval request
export async function createApprovalRequest(
  module: string,
  recordId: string,
  requesterId: number,
): Promise<ApprovalRequest | null> {
  try {
    // Get the module settings to check if approval is required
    const settings = await pool.query("SELECT * FROM module_settings WHERE module = $1", [module])

    if (settings.rows.length === 0 || !settings.rows[0].requires_approval) {
      // If approval is not required, return null
      return null
    }

    // Get the workflow for this module
    const workflowId = settings.rows[0].default_workflow_id

    if (!workflowId) {
      throw new Error(`No default workflow configured for module: ${module}`)
    }

    // Create the approval request
    const result = await pool.query(
      `INSERT INTO approval_requests 
      (workflow_id, module, record_id, requester_id, status) 
      VALUES ($1, $2, $3, $4, $5) 
      RETURNING *`,
      [workflowId, module, recordId, requesterId, "pending"],
    )

    return result.rows[0] as ApprovalRequest
  } catch (error) {
    console.error("Error creating approval request:", error)
    return null
  }
}

/**
 * Gets pending approval requests for a user
 */
export async function getPendingApprovals(userId: number, userRoles: string[]) {
  try {
    // Get the current step for each request
    const result = await pool.query(
      `SELECT ar.*, ws.approver_role, ws.step_order, w.name as workflow_name, m.name as module_name
       FROM approval_requests ar
       JOIN workflows w ON ar.workflow_id = w.id
       JOIN modules m ON ar.module_id = m.id
       JOIN approval_steps ast ON ar.id = ast.request_id
       JOIN workflow_steps ws ON ast.step_id = ws.id
       WHERE ar.status = 'PENDING'
       AND ast.status = 'PENDING'
       AND ws.approver_role = ANY($1)
       AND NOT EXISTS (
         SELECT 1 FROM approval_steps ast2
         JOIN workflow_steps ws2 ON ast2.step_id = ws2.id
         WHERE ast2.request_id = ar.id
         AND ws2.step_order < ws.step_order
         AND ast2.status = 'PENDING'
       )
       ORDER BY ar.created_at DESC`,
      [userRoles],
    )

    return result.rows
  } catch (error) {
    console.error("Failed to get pending approvals:", error)
    throw new Error("Failed to get pending approvals")
  }
}

// Function to approve a request at a specific level
export async function approveRequest(
  requestId: number,
  approverId: number,
  level: 1 | 2 | 3,
  comment?: string,
): Promise<boolean> {
  try {
    // Get the current request
    const request = await pool.query("SELECT * FROM approval_requests WHERE id = $1", [requestId])

    if (request.rows.length === 0) {
      throw new Error(`Approval request not found: ${requestId}`)
    }

    const currentRequest = request.rows[0]

    // Get the workflow to check required levels
    const workflow = await pool.query("SELECT * FROM approval_workflows WHERE id = $1", [currentRequest.workflow_id])

    if (workflow.rows.length === 0) {
      throw new Error(`Workflow not found: ${currentRequest.workflow_id}`)
    }

    const currentWorkflow = workflow.rows[0]

    // Check if the current level is valid for this workflow
    if (level === 1 && !currentWorkflow.requires_level1) {
      throw new Error("Level 1 approval is not required for this workflow")
    }

    if (level === 2 && !currentWorkflow.requires_level2) {
      throw new Error("Level 2 approval is not required for this workflow")
    }

    if (level === 3 && !currentWorkflow.requires_level3) {
      throw new Error("Level 3 approval is not required for this workflow")
    }

    // Check if the request is in the correct state for this approval
    if (level === 1 && currentRequest.status !== "pending") {
      throw new Error("Request is not in pending state for level 1 approval")
    }

    if (level === 2 && currentRequest.status !== "approved_level_1") {
      throw new Error("Request is not approved at level 1 for level 2 approval")
    }

    if (level === 3 && currentRequest.status !== "approved_level_2") {
      throw new Error("Request is not approved at level 2 for level 3 approval")
    }

    // Update the request with the approval
    const updateData: any = {}

    if (level === 1) {
      updateData.level1_approver_id = approverId
      updateData.level1_approval_date = new Date()
      updateData.status = currentWorkflow.requires_level2
        ? "approved_level_1"
        : currentWorkflow.requires_level3
          ? "approved_level_1"
          : "completed"
    } else if (level === 2) {
      updateData.level2_approver_id = approverId
      updateData.level2_approval_date = new Date()
      updateData.status = currentWorkflow.requires_level3 ? "approved_level_2" : "completed"
    } else if (level === 3) {
      updateData.level3_approver_id = approverId
      updateData.level3_approval_date = new Date()
      updateData.status = "completed"
    }

    updateData.updated_at = new Date()

    // Build the SET clause dynamically
    const setClauses = Object.keys(updateData)
      .map((key, index) => `${key} = $${index + 1}`)
      .join(", ")
    const values = Object.values(updateData)

    await pool.query(`UPDATE approval_requests SET ${setClauses} WHERE id = $${values.length + 1}`, [
      ...values,
      requestId,
    ])

    // Add a comment if provided
    if (comment) {
      await pool.query(
        `INSERT INTO approval_comments (approval_request_id, user_id, comment) 
        VALUES ($1, $2, $3)`,
        [requestId, approverId, comment],
      )
    }

    return true
  } catch (error) {
    console.error("Error approving request:", error)
    return false
  }
}

/**
 * Rejects a request
 */
export async function rejectRequest(requestId: number, rejectedBy: number, reason: string): Promise<boolean> {
  try {
    // Update the request with the rejection
    await pool.query(
      `UPDATE approval_requests 
      SET status = 'rejected', rejected_by = $1, rejection_date = $2, rejection_reason = $3, updated_at = $4 
      WHERE id = $5`,
      [rejectedBy, new Date(), reason, new Date(), requestId],
    )

    // Add a comment with the rejection reason
    await pool.query(
      `INSERT INTO approval_comments (approval_request_id, user_id, comment) 
      VALUES ($1, $2, $3)`,
      [requestId, rejectedBy, `Rejected: ${reason}`],
    )

    return true
  } catch (error) {
    console.error("Error rejecting request:", error)
    return false
  }
}

// Function to get all approval requests for a user to approve
export async function getApprovalRequestsForApprover(approverId: number, module?: string): Promise<ApprovalRequest[]> {
  try {
    // Get all pending requests that this user can approve
    let query = `
     SELECT ar.* 
     FROM approval_requests ar
     WHERE ar.status = 'pending'
   `

    const params = []

    if (module) {
      query += " AND ar.module = $1"
      params.push(module)
    }

    const requests = await pool.query(query, params)

    // Filter requests based on the user's permission level
    const result: ApprovalRequest[] = []

    for (const request of requests.rows) {
      // Check if the user has permission to approve this request
      const hasPermissionResult = await checkApprovalPermission(approverId, request.module, request.status)

      if (hasPermissionResult) {
        result.push(request as ApprovalRequest)
      }
    }

    return result
  } catch (error) {
    console.error("Error getting approval requests:", error)
    return []
  }
}

// Function to check if a user has permission to approve a request
async function checkApprovalPermission(userId: number, module: string, status: string): Promise<boolean> {
  try {
    // Determine the required permission level based on the status
    let requiredLevel: string

    switch (status) {
      case "pending":
        requiredLevel = "approve_level_1"
        break
      case "approved_level_1":
        requiredLevel = "approve_level_2"
        break
      case "approved_level_2":
        requiredLevel = "approve_level_3"
        break
      default:
        return false
    }

    // Check if the user has the required permission
    // This is a simplified version - in a real app, you'd check against your permissions system
    const result = await pool.query(
      `SELECT COUNT(*) FROM user_permissions 
      WHERE user_id = $1 AND module = $2 AND permission = $3`,
      [userId, module, requiredLevel],
    )

    return Number.parseInt(result.rows[0].count) > 0
  } catch (error) {
    console.error("Error checking approval permission:", error)
    return false
  }
}

// Function to get the approval status of a record
export async function getApprovalStatus(module: string, recordId: string): Promise<string | null> {
  try {
    // Get the latest approval request for this record
    const requests = await pool.query(
      `SELECT * FROM approval_requests 
      WHERE module = $1 AND record_id = $2 
      ORDER BY created_at DESC 
      LIMIT 1`,
      [module, recordId],
    )

    if (requests.rows.length === 0) {
      return null
    }

    return requests.rows[0].status
  } catch (error) {
    console.error("Error getting approval status:", error)
    return null
  }
}
