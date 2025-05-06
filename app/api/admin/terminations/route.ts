import { type NextRequest, NextResponse } from "next/server"
import { TerminationService, type TerminationInput } from "@/app/admin/services/termination-service"

const terminationService = new TerminationService()

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("query")

    let terminations
    if (query) {
      terminations = await terminationService.searchTerminations(query)
    } else {
      terminations = await terminationService.getTerminations()
    }

    return NextResponse.json({ terminations })
  } catch (error) {
    console.error("Error fetching terminations:", error)
    return NextResponse.json(
      { error: "Failed to fetch terminations", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    // Validate required fields
    const requiredFields = ["employee_id", "company", "notice_date", "termination_date"]
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    const terminationInput: TerminationInput = {
      employee_id: data.employee_id,
      company: data.company,
      notice_date: data.notice_date,
      termination_date: data.termination_date,
      reason: data.reason || "",
    }

    const termination = await terminationService.createTermination(terminationInput)

    return NextResponse.json({ termination }, { status: 201 })
  } catch (error) {
    console.error("Error creating termination:", error)
    return NextResponse.json(
      { error: "Failed to create termination", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}
