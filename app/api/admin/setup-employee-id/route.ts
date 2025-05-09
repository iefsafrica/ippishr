import { NextResponse } from "next/server"
import { setupEmployeeIdGeneration } from "@/scripts/setup-employee-id-generation"

export async function POST(request: Request) {
  try {
    // Check for admin authorization
    // This is a placeholder - you should implement proper authorization
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Run the setup
    await setupEmployeeIdGeneration()

    return NextResponse.json({
      success: true,
      message: "Employee ID generation setup completed successfully",
    })
  } catch (error) {
    console.error("Error setting up employee ID generation:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to set up employee ID generation",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
