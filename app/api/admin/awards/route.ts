import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const company = searchParams.get("company") || ""
    const department = searchParams.get("department") || ""
    const startDate = searchParams.get("startDate") || ""
    const endDate = searchParams.get("endDate") || ""

    const awardService = new AwardService()
    const { awards, total } = await awardService.getAwards(page, limit, search, company, department, startDate, endDate)

    return NextResponse.json({
      awards,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error in GET /api/admin/awards:", error)
    return NextResponse.json({ error: "Failed to fetch awards" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    // Validate required fields
    const requiredFields = ["award_name", "employee_id", "employee_name", "company", "department", "award_date"]
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    const awardService = new AwardService()
    const award = await awardService.createAward(data)

    return NextResponse.json(award, { status: 201 })
  } catch (error) {
    console.error("Error in POST /api/admin/awards:", error)
    return NextResponse.json({ error: "Failed to create award" }, { status: 500 })
  }
}
