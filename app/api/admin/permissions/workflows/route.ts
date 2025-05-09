import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { approvalWorkflows } from "@/lib/permissions-schema"
import { withPermission } from "@/lib/permissions"

// Get all workflows
async function getWorkflows(req: Request) {
  try {
    const allWorkflows = await db.select().from(approvalWorkflows).orderBy(approvalWorkflows.name)
    return NextResponse.json({ workflows: allWorkflows })
  } catch (error) {
    console.error("Error getting workflows:", error)
    return NextResponse.json({ error: "Failed to get workflows" }, { status: 500 })
  }
}

// Create a new workflow
async function createWorkflow(req: Request) {
  try {
    const data = await req.json()
    const { name, module, description, requiresLevel1, requiresLevel2, requiresLevel3 } = data

    if (!name || !module) {
      return NextResponse.json({ error: "Workflow name and module are required" }, { status: 400 })
    }

    const result = await db
      .insert(approvalWorkflows)
      .values({
        name,
        module,
        description,
        requiresLevel1: requiresLevel1 !== undefined ? requiresLevel1 : true,
        requiresLevel2: requiresLevel2 !== undefined ? requiresLevel2 : false,
        requiresLevel3: requiresLevel3 !== undefined ? requiresLevel3 : false,
        isActive: true,
      })
      .returning()

    return NextResponse.json({ workflow: result[0] })
  } catch (error) {
    console.error("Error creating workflow:", error)
    return NextResponse.json({ error: "Failed to create workflow" }, { status: 500 })
  }
}

export const GET = withPermission(getWorkflows, "documents", "view_only")
export const POST = withPermission(createWorkflow, "documents", "full_access")
