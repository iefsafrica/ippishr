import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest, { params }: { params: { employeeId: string } }) {
  const employeeId = params.employeeId

  try {
    const awardService = new AwardService()
    const awards = await awardService.getAwardsByEmployeeId(employeeId)

    return NextResponse.json({ awards })
  } catch (error) {
    console.error(`Error in GET /api/admin/awards/employee/${employeeId}:`, error)
    return NextResponse.json({ error: "Failed to fetch employee awards" }, { status: 500 })
  }
}
