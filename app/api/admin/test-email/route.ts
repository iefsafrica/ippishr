import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { EmailService } from "@/app/admin/services/email-service"

// Define schema for email test validation
const emailTestSchema = z.object({
  email: z.string().email("Invalid email address"),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate email test data
    const validatedData = emailTestSchema.parse(body)

    // Initialize the email service
    EmailService.initialize()

    // Send a test email
    const result = await EmailService.testEmailConfiguration(validatedData.email)

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || "Failed to send test email",
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      message: "Test email sent successfully",
      messageId: result.messageId,
    })
  } catch (error) {
    console.error("Error sending test email:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email address",
          details: error.errors,
        },
        { status: 400 },
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to send test email",
      },
      { status: 500 },
    )
  }
}
