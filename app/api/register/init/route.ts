import { NextResponse } from "next/server"
import { db, generateRegistrationId } from "@/lib/db"

export async function POST() {
  try {
    const registrationId = generateRegistrationId()

    // Create a new registration
    await db.execute(`
      INSERT INTO registrations (registration_id, status, current_step)
      VALUES ('${registrationId}', 'draft', 'verification')
    `)

    // Add to history
    await db.execute(`
      INSERT INTO registration_history (registration_id, action, details) 
      VALUES ('${registrationId}', 'created', 'Registration initiated')
    `)

    return NextResponse.json({
      success: true,
      registrationId,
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
