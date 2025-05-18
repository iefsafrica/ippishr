import { type NextRequest, NextResponse } from "next/server"
import { verifyNIN } from "@/lib/verification-service"

export async function POST(request: NextRequest) {
  try {
    const { nin } = await request.json()

    if (!nin || nin.trim().length !== 11) {
      return NextResponse.json({ success: false, message: "Invalid NIN format" }, { status: 400 })
    }

    // In a real application, this would call an external API
    // For now, we'll simulate the verification
    const result = await verifyNIN(nin)

    return NextResponse.json({
      success: true,
      verified: result.verified,
      message: result.message,
    })
  } catch (error) {
    console.error("NIN verification error:", error)
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred"
    return NextResponse.json({ success: false, message: "Verification failed", error: errorMessage }, { status: 500 })
  }
}
