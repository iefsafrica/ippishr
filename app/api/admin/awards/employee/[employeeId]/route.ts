import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest, { params }: { params: { employeeId: string } }) {
  try {
    const employeeId = params.employeeId

    const awardService = new AwardService()
    const awards = await awardService.getAwardsByEmployeeId(employeeId)

    return NextResponse.json({ awards })
  } catch (error) {
    console.error(`Error in GET /api/admin/awards/employee/${params.employeeId}:`, error)
    return NextResponse.json({ error: "Failed to fetch employee awards" }, { status: 500 })
  }
}
