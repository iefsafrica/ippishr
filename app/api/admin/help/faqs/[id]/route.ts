import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { z } from "zod"

const sql = neon(process.env.DATABASE_URL!)

// Schema for FAQ validation
const faqUpdateSchema = z.object({
  question: z.string().min(5, "Question must be at least 5 characters").optional(),
  answer: z.string().min(10, "Answer must be at least 10 characters").optional(),
  category: z.string().optional(),
  is_published: z.boolean().optional(),
})

// GET a specific FAQ
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    const faq = await sql("SELECT * FROM faqs WHERE id = $1", [id])

    if (!faq || faq.length === 0) {
      return NextResponse.json({ error: "FAQ not found" }, { status: 404 })
    }

    return NextResponse.json({ faq: faq[0] }, { status: 200 })
  } catch (error) {
    console.error("Error fetching FAQ:", error)
    return NextResponse.json({ error: "Failed to fetch FAQ" }, { status: 500 })
  }
}

// PUT (update) a specific FAQ
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const body = await req.json()

    // Validate the request body
    const validatedData = faqUpdateSchema.parse(body)

    // Check if FAQ exists
    const existingFaq = await sql("SELECT * FROM faqs WHERE id = $1", [id])

    if (!existingFaq || existingFaq.length === 0) {
      return NextResponse.json({ error: "FAQ not found" }, { status: 404 })
    }

    // Build the update query dynamically based on provided fields
    const updates: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (validatedData.question !== undefined) {
      updates.push(`question = $${paramCount++}`)
      values.push(validatedData.question)
    }

    if (validatedData.answer !== undefined) {
      updates.push(`answer = $${paramCount++}`)
      values.push(validatedData.answer)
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
      UPDATE faqs 
      SET ${updates.join(", ")} 
      WHERE id = $${paramCount} 
      RETURNING *
    `

    const updatedFaq = await sql(updateQuery, values)

    return NextResponse.json({ faq: updatedFaq[0] }, { status: 200 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 })
    }

    console.error("Error updating FAQ:", error)
    return NextResponse.json({ error: "Failed to update FAQ" }, { status: 500 })
  }
}

// DELETE a specific FAQ
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    // Check if FAQ exists
    const existingFaq = await sql("SELECT * FROM faqs WHERE id = $1", [id])

    if (!existingFaq || existingFaq.length === 0) {
      return NextResponse.json({ error: "FAQ not found" }, { status: 404 })
    }

    await sql("DELETE FROM faqs WHERE id = $1", [id])

    return NextResponse.json({ message: "FAQ deleted successfully" }, { status: 200 })
  } catch (error) {
    console.error("Error deleting FAQ:", error)
    return NextResponse.json({ error: "Failed to delete FAQ" }, { status: 500 })
  }
}
