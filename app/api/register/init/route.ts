import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { generateRegistrationId } from "@/lib/db"

// Create a SQL client using neon
const sqlClient = neon(process.env.DATABASE_URL!)

export async function POST() {
  try {
    // Generate a unique registration ID
    const registrationId = await generateRegistrationId()

    // Create a new registration record
    const result = await sqlClient`
      INSERT INTO registrations (registration_id, status, current_step)
      VALUES (${registrationId}, 'draft', 'verification')
      RETURNING *
    `

    if (!result || result.length === 0) {
      console.error("Failed to create registration record")
      return NextResponse.json({ error: "Failed to initialize registration" }, { status: 500 })
    }

    // Add to history
    await sqlClient`
      INSERT INTO registration_history (registration_id, action, details) 
      VALUES (${registrationId}, 'created', 'Registration initiated')
    `

    return NextResponse.json({
      success: true,
      registrationId,
      message: "Registration initialized successfully",
    })
  } catch (error) {
    console.error("Error initializing registration:", error)
    return NextResponse.json({ error: "Failed to initialize registration" }, { status: 500 })
  }
}
