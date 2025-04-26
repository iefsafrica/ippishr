import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { z } from "zod"
import { sendEmail } from "@/lib/email-utils"

const sql = neon(process.env.DATABASE_URL!)

// Schema for support ticket validation
const supportTicketSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
})

// GET all support tickets (admin only)
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const status = url.searchParams.get("status")
    const search = url.searchParams.get("search")

    let query = "SELECT * FROM support_tickets"
    const params: any[] = []
    let paramCount = 1

    if (status) {
      query += ` WHERE status = $${paramCount++}`
      params.push(status)
    }

    if (search) {
      const searchParam = `%${search}%`
      if (params.length > 0) {
        query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR subject ILIKE $${paramCount} OR message ILIKE $${paramCount})`
        params.push(searchParam)
      } else {
        query += ` WHERE (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR subject ILIKE $${paramCount} OR message ILIKE $${paramCount})`
        params.push(searchParam)
      }
    }

    query += " ORDER BY created_at DESC"

    const tickets = await sql(query, params)

    return NextResponse.json({ tickets }, { status: 200 })
  } catch (error) {
    console.error("Error fetching support tickets:", error)
    return NextResponse.json({ error: "Failed to fetch support tickets" }, { status: 500 })
  }
}

// POST a new support ticket
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Validate the request body
    const validatedData = supportTicketSchema.parse(body)

    const { name, email, subject, message } = validatedData

    // Insert the ticket into the database
    const result = await sql(
      `INSERT INTO support_tickets (name, email, subject, message) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [name, email, subject, message],
    )

    const ticket = result[0]

    // Send confirmation email to the user
    try {
      await sendEmail({
        to: email,
        subject: `IPPIS Support Ticket Confirmation: ${subject}`,
        text: `
          Dear ${name},
          
          Thank you for contacting IPPIS Support. Your ticket has been received and will be addressed shortly.
          
          Ticket Details:
          - Ticket ID: ${ticket.id}
          - Subject: ${subject}
          - Status: Open
          
          We aim to respond to all inquiries within 24-48 business hours.
          
          Regards,
          IPPIS Support Team
        `,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2e7d32;">IPPIS Support Ticket Confirmation</h2>
            <p>Dear ${name},</p>
            <p>Thank you for contacting IPPIS Support. Your ticket has been received and will be addressed shortly.</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Ticket Details:</h3>
              <p><strong>Ticket ID:</strong> ${ticket.id}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Status:</strong> <span style="color: #2e7d32;">Open</span></p>
            </div>
            <p>We aim to respond to all inquiries within 24-48 business hours.</p>
            <p>Regards,<br>IPPIS Support Team</p>
          </div>
        `,
      })
    } catch (emailError) {
      console.error("Error sending confirmation email:", emailError)
      // Continue even if email fails
    }

    // Send notification to admin
    try {
      const adminEmail = process.env.ADMIN_EMAIL || "admin@ippis.gov.ng"
      await sendEmail({
        to: adminEmail,
        subject: `New Support Ticket: ${subject}`,
        text: `
          A new support ticket has been submitted:
          
          Ticket ID: ${ticket.id}
          Name: ${name}
          Email: ${email}
          Subject: ${subject}
          Message: ${message}
          
          Please respond to this ticket as soon as possible.
        `,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2e7d32;">New Support Ticket</h2>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Ticket ID:</strong> ${ticket.id}</p>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Message:</strong></p>
              <div style="background-color: white; padding: 10px; border-radius: 3px;">
                ${message}
              </div>
            </div>
            <p>Please respond to this ticket as soon as possible.</p>
          </div>
        `,
      })
    } catch (emailError) {
      console.error("Error sending admin notification:", emailError)
      // Continue even if email fails
    }

    return NextResponse.json(
      {
        message: "Support ticket submitted successfully",
        ticket: {
          id: ticket.id,
          status: ticket.status,
          created_at: ticket.created_at,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 })
    }

    console.error("Error creating support ticket:", error)
    return NextResponse.json({ error: "Failed to create support ticket" }, { status: 500 })
  }
}
