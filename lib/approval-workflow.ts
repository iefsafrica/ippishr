import { db } from "@/lib/db"
import {
  approvalRequests,
  approvalWorkflows,
  approvalComments,
  moduleSettings,
  type approvalStatusEnum,
} from "@/lib/permissions-schema"
import { eq, and, desc } from "drizzle-orm"
import { hasPermission } from "@/lib/permissions"
import type { Module, PermissionLevel } from "@/lib/types"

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
    const settings = await db.select().from(moduleSettings).where(eq(moduleSettings.module, module))

    if (settings.length === 0 || !settings[0].requiresApproval) {
      // If approval is not required, return null
      return null
    }

    // Get the workflow for this module
    const workflowId = settings[0].defaultWorkflowId

    if (!workflowId) {
      throw new Error(`No default workflow configured for module: ${module}`)
    }

    // Create the approval request
    const result = await db
      .insert(approvalRequests)
      .values({
        workflowId,
        module,
        recordId,
        requesterId,
        status: "pending",
      })
      .returning()

    return result[0] as ApprovalRequest
  } catch (error) {
    console.error("Error creating approval request:", error)
    return null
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
    const request = await db.select().from(approvalRequests).where(eq(approvalRequests.id, requestId))

    if (request.length === 0) {
      throw new Error(`Approval request not found: ${requestId}`)
    }

    const currentRequest = request[0]

    // Get the workflow to check required levels
    const workflow = await db
      .select()
      .from(approvalWorkflows)
      .where(eq(approvalWorkflows.id, currentRequest.workflowId))

    if (workflow.length === 0) {
      throw new Error(`Workflow not found: ${currentRequest.workflowId}`)
    }

    const currentWorkflow = workflow[0]

    // Check if the current level is valid for this workflow
    if (level === 1 && !currentWorkflow.requiresLevel1) {
      throw new Error("Level 1 approval is not required for this workflow")
    }

    if (level === 2 && !currentWorkflow.requiresLevel2) {
      throw new Error("Level 2 approval is not required for this workflow")
    }

    if (level === 3 && !currentWorkflow.requiresLevel3) {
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
      updateData.level1ApproverId = approverId
      updateData.level1ApprovalDate = new Date()
      updateData.status = currentWorkflow.requiresLevel2
        ? "approved_level_1"
        : currentWorkflow.requiresLevel3
          ? "approved_level_1"
          : "completed"
    } else if (level === 2) {
      updateData.level2ApproverId = approverId
      updateData.level2ApprovalDate = new Date()
      updateData.status = currentWorkflow.requiresLevel3 ? "approved_level_2" : "completed"
    } else if (level === 3) {
      updateData.level3ApproverId = approverId
      updateData.level3ApprovalDate = new Date()
      updateData.status = "completed"
    }

    updateData.updatedAt = new Date()

    await db.update(approvalRequests).set(updateData).where(eq(approvalRequests.id, requestId))

    // Add a comment if provided
    if (comment) {
      await db.insert(approvalComments).values({
        approvalRequestId: requestId,
        userId: approverId,
        comment,
      })
    }

    return true
  } catch (error) {
    console.error("Error approving request:", error)
    return false
  }
}

// Function to reject a request
export async function rejectRequest(requestId: number, rejectedBy: number, reason: string): Promise<boolean> {
  try {
    // Update the request with the rejection
    await db
      .update(approvalRequests)
      .set({
        status: "rejected",
        rejectedBy,
        rejectionDate: new Date(),
        rejectionReason: reason,
        updatedAt: new Date(),
      })
      .where(eq(approvalRequests.id, requestId))

    // Add a comment with the rejection reason
    await db.insert(approvalComments).values({
      approvalRequestId: requestId,
      userId: rejectedBy,
      comment: `Rejected: ${reason}`,
    })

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
    const requests = await db
      .select()
      .from(approvalRequests)
      .where(
        module
          ? and(eq(approvalRequests.module, module), eq(approvalRequests.status, "pending"))
          : eq(approvalRequests.status, "pending"),
      )

    // Filter requests based on the user's permission level
    const result: ApprovalRequest[] = []

    for (const request of requests) {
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
async function checkApprovalPermission(
  userId: number,
  module: string,
  status: (typeof approvalStatusEnum.enumValues)[number],
): Promise<boolean> {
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
    return await hasPermission(userId, module as Module, requiredLevel as PermissionLevel)
  } catch (error) {
    console.error("Error checking approval permission:", error)
    return false
  }
}

// Function to get the approval status of a record
export async function getApprovalStatus(
  module: string,
  recordId: string,
): Promise<(typeof approvalStatusEnum.enumValues)[number] | null> {
  try {
    // Get the latest approval request for this record
    const requests = await db
      .select()
      .from(approvalRequests)
      .where(and(eq(approvalRequests.module, module), eq(approvalRequests.recordId, recordId)))
      .orderBy(desc(approvalRequests.createdAt))
      .limit(1)

    if (requests.length === 0) {
      return null
    }

    return requests[0].status
  } catch (error) {
    console.error("Error getting approval status:", error)
    return null
  }
}
