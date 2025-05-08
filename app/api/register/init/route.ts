import { NextResponse } from "next/server"
import { createRegistration } from "@/lib/database"

export async function POST() {
  try {
    // Create a new registration using the database utility function
    const registration = await createRegistration()

    return NextResponse.json({
      success: true,
      registrationId: registration.registrationId,
    })
  } catch (error) {
    console.error("Registration initialization error:", error)
    return NextResponse.json(
      {
        error: "Failed to initialize registration",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
