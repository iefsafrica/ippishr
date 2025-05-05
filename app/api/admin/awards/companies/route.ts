import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest) {
  try {
    const awardService = new AwardService()
    const companies = await awardService.getCompanies()

    return NextResponse.json({ companies })
  } catch (error) {
    console.error("Error in GET /api/admin/awards/companies:", error)
    return NextResponse.json({ error: "Failed to fetch companies" }, { status: 500 })
  }
}
