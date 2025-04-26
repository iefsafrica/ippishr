import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { z } from "zod"
import { sendEmail } from "@/lib/email-utils"

const sql = neon(process.env.DATABASE_URL!)

// Schema for support ticket update validation
const ticketUpdateSchema = z.object({
  status: z.enum(["open", "in-progress", "resolved", "closed"]).optional(),
  assigned_to: z.string().optional().nullable(),
  admin_response: z.string().optional(),
})

// GET a specific support ticket
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    const ticket = await sql("SELECT * FROM support_tickets WHERE id = $1", [id])

    if (!ticket || ticket.length === 0) {
      return NextResponse.json({ error: "Support ticket not found" }, { status: 404 })
    }

    return NextResponse.json({ ticket: ticket[0] }, { status: 200 })
  } catch (error) {
    console.error("Error fetching support ticket:", error)
    return NextResponse.json({ error: "Failed to fetch support ticket" }, { status: 500 })
  }
}

// PUT (update) a specific support ticket
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const body = await req.json()

    // Validate the request body
    const validatedData = ticketUpdateSchema.parse(body)

    // Check if ticket exists
    const existingTicket = await sql("SELECT * FROM support_tickets WHERE id = $1", [id])

    if (!existingTicket || existingTicket.length === 0) {
      return NextResponse.json({ error: "Support ticket not found" }, { status: 404 })
    }

    const ticket = existingTicket[0]

    // Build the update query dynamically based on provided fields
    const updates: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (validatedData.status !== undefined) {
      updates.push(`status = $${paramCount++}`)
      values.push(validatedData.status)

      // If status is resolved, set resolved_at timestamp
      if (validatedData.status === "resolved" && ticket.status !== "resolved") {
        updates.push(`resolved_at = CURRENT_TIMESTAMP`)
      }
    }

    if (validatedData.assigned_to !== undefined) {
      updates.push(`assigned_to = $${paramCount++}`)
      values.push(validatedData.assigned_to)
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`)

    // Add the ID as the last parameter
    values.push(id)

    const updateQuery = `
      UPDATE support_tickets 
      SET ${updates.join(", ")} 
      WHERE id = $${paramCount} 
      RETURNING *
    `

    const updatedTicket = await sql(updateQuery, values)

    // If admin response is provided, send email to the user
    if (validatedData.admin_response && updatedTicket[0]) {
      try {
        await sendEmail({
          to: updatedTicket[0].email,
          subject: `IPPIS Support: Update on your ticket #${id}`,
          text: `
            Dear ${updatedTicket[0].name},
            
            We have an update regarding your support ticket #${id} about "${updatedTicket[0].subject}".
            
            ${validatedData.admin_response}
            
            Current status: ${updatedTicket[0].status}
            
            If you have any further questions, please reply to this email or submit a new support request.
            
            Regards,
            IPPIS Support Team
          `,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2e7d32;">IPPIS Support Update</h2>
              <p>Dear ${updatedTicket[0].name},</p>
              <p>We have an update regarding your support ticket #${id} about "${updatedTicket[0].subject}".</p>
              <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                ${validatedData.admin_response}
              </div>
              <p><strong>Current status:</strong> ${updatedTicket[0].status}</p>
              <p>If you have any further questions, please reply to this email or submit a new support request.</p>
              <p>Regards,<br>IPPIS Support Team</p>
            </div>
          `,
        })
      } catch (emailError) {
        console.error("Error sending response email:", emailError)
        // Continue even if email fails
      }
    }

    return NextResponse.json({ ticket: updatedTicket[0] }, { status: 200 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 })
    }

    console.error("Error updating support ticket:", error)
    return NextResponse.json({ error: "Failed to update support ticket" }, { status: 500 })
  }
}

// DELETE a specific support ticket
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    // Check if ticket exists
    const existingTicket = await sql("SELECT * FROM support_tickets WHERE id = $1", [id])

    if (!existingTicket || existingTicket.length === 0) {
      return NextResponse.json({ error: "Support ticket not found" }, { status: 404 })
    }

    await sql("DELETE FROM support_tickets WHERE id = $1", [id])

    return NextResponse.json({ message: "Support ticket deleted successfully" }, { status: 200 })
  } catch (error) {
    console.error("Error deleting support ticket:", error)
    return NextResponse.json({ error: "Failed to delete support ticket" }, { status: 500 })
  }
}
