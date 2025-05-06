import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest, { params }: { params: { employeeId: string } }) {
  try {
    const awardService = new AwardService()
    const employeeId = Number.parseInt(params.employeeId)

    if (isNaN(employeeId)) {
      return NextResponse.json({ error: "Invalid employee ID" }, { status: 400 })
    }

    const awards = await awardService.getAwardsByEmployeeId(employeeId)
    return NextResponse.json({ awards })
  } catch (error) {
    console.error("Error fetching employee awards:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch employee awards" },
      { status: 500 },
    )
  }
}
