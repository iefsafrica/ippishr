import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { z } from "zod"

const sql = neon(process.env.DATABASE_URL!)

// Schema for user guide update validation
const guideUpdateSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").optional(),
  description: z.string().min(10, "Description must be at least 10 characters").optional(),
  file_path: z.string().min(1, "File path is required").optional(),
  file_size: z.string().min(1, "File size is required").optional(),
  file_type: z.string().min(1, "File type is required").optional(),
  category: z.string().optional(),
  is_published: z.boolean().optional(),
})

// GET a specific user guide
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    const guide = await sql("SELECT * FROM user_guides WHERE id = $1", [id])

    if (!guide || guide.length === 0) {
      return NextResponse.json({ error: "User guide not found" }, { status: 404 })
    }

    return NextResponse.json({ guide: guide[0] }, { status: 200 })
  } catch (error) {
    console.error("Error fetching user guide:", error)
    return NextResponse.json({ error: "Failed to fetch user guide" }, { status: 500 })
  }
}

// PUT (update) a specific user guide
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const body = await req.json()

    // Validate the request body
    const validatedData = guideUpdateSchema.parse(body)

    // Check if user guide exists
    const existingGuide = await sql("SELECT * FROM user_guides WHERE id = $1", [id])

    if (!existingGuide || existingGuide.length === 0) {
      return NextResponse.json({ error: "User guide not found" }, { status: 404 })
    }

    // Build the update query dynamically based on provided fields
    const updates: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (validatedData.title !== undefined) {
      updates.push(`title = $${paramCount++}`)
      values.push(validatedData.title)
    }

    if (validatedData.description !== undefined) {
      updates.push(`description = $${paramCount++}`)
      values.push(validatedData.description)
    }

    if (validatedData.file_path !== undefined) {
      updates.push(`file_path = $${paramCount++}`)
      values.push(validatedData.file_path)
    }

    if (validatedData.file_size !== undefined) {
      updates.push(`file_size = $${paramCount++}`)
      values.push(validatedData.file_size)
    }

    if (validatedData.file_type !== undefined) {
      updates.push(`file_type = $${paramCount++}`)
      values.push(validatedData.file_type)
    }

    if (validatedData.category !== undefined) {
      updates.push(`category = $${paramCount++}`)
      values.push(validatedData.category)
    }

    if (validatedData.is_published !== undefined) {
      updates.push(`is_published = $${paramCount++}`)
      values.push(validatedData.is_published)
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`)

    // Add the ID as the last parameter
    values.push(id)

    const updateQuery = `
      UPDATE user_guides 
      SET ${updates.join(", ")} 
      WHERE id = $${paramCount} 
      RETURNING *
    `

    const updatedGuide = await sql(updateQuery, values)

    return NextResponse.json({ guide: updatedGuide[0] }, { status: 200 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 })
    }

    console.error("Error updating user guide:", error)
    return NextResponse.json({ error: "Failed to update user guide" }, { status: 500 })
  }
}

// DELETE a specific user guide
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    // Check if user guide exists
    const existingGuide = await sql("SELECT * FROM user_guides WHERE id = $1", [id])

    if (!existingGuide || existingGuide.length === 0) {
      return NextResponse.json({ error: "User guide not found" }, { status: 404 })
    }

    await sql("DELETE FROM user_guides WHERE id = $1", [id])

    return NextResponse.json({ message: "User guide deleted successfully" }, { status: 200 })
  } catch (error) {
    console.error("Error deleting user guide:", error)
    return NextResponse.json({ error: "Failed to delete user guide" }, { status: 500 })
  }
}
