import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search") || ""
    const company = searchParams.get("company") || ""
    const department = searchParams.get("department") || ""
    const startDate = searchParams.get("startDate") || ""
    const endDate = searchParams.get("endDate") || ""
    const format = searchParams.get("format") || "pdf"

    const awardService = new AwardService()
    const { awards } = await awardService.getAwards(
      1,
      1000, // Get all awards for export
      search,
      company,
      department,
      startDate,
      endDate,
    )

    // In a real implementation, we would generate PDF or Excel here
    // For now, we'll just return the data
    return NextResponse.json({ awards, format })
  } catch (error) {
    console.error("Error in GET /api/admin/awards/export:", error)
    return NextResponse.json({ error: "Failed to export awards" }, { status: 500 })
  }
}
