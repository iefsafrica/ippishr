import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest) {
  try {
    const awardService = new AwardService()
    const departments = await awardService.getDepartments()

    return NextResponse.json({ departments })
  } catch (error) {
    console.error("Error in GET /api/admin/awards/departments:", error)
    return NextResponse.json({ error: "Failed to fetch departments" }, { status: 500 })
  }
}
