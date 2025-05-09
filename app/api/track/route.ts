import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const registrationId = searchParams.get("id")

    if (!registrationId) {
      return NextResponse.json(
        {
          error: "Missing registration ID",
        },
        { status: 400 },
      )
    }

    // Get registration data
    const registrationResult = await db.execute(`
      SELECT * FROM registrations WHERE registration_id = '${registrationId}'
    `)

    if (registrationResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Registration not found",
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: registrationResult.rows[0],
    })
  } catch (error) {
    console.error("Track registration error:", error)
    return NextResponse.json(
      {
        error: "Failed to track registration",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
