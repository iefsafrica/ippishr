import { NextResponse } from "next/server"
import { setupEmployeesDatabase } from "@/scripts/setup-employees-db"
import { auth } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await auth()
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get request body to check if we should seed sample data
    const body = await request.json().catch(() => ({}))
    const seedSampleData = body.seedSampleData === true

    // Set environment variable for seeding
    process.env.SEED_SAMPLE_DATA = seedSampleData ? "true" : "false"

    // Run the setup
    const result = await setupEmployeesDatabase()

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Employees database initialized successfully",
      })
    } else {
      return NextResponse.json(
        {
          error: "Failed to initialize employees database",
          details: result.error,
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Initialize employees database error:", error)
    return NextResponse.json(
      {
        error: "Failed to initialize employees database",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
