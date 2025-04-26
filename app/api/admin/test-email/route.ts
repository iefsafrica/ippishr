import { NextResponse } from "next/server"
import { EmailService } from "@/app/admin/services/email-service"

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        {
          error: "Email address is required",
        },
        { status: 400 },
      )
    }

    // Initialize the email service if not already initialized
    EmailService.initialize()

    // Send a test email
    const result = await EmailService.testEmailConfiguration(email)

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Failed to send test email",
          details: result.error,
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
    console.error("Test email error:", error)
    return NextResponse.json(
      {
        error: "Failed to send test email",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
