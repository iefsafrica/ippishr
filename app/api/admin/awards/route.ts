import { type NextRequest, NextResponse } from "next/server"
import { AwardService, type AwardInput } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const search = searchParams.get("search") || ""
  const company = searchParams.get("company") || ""
  const department = searchParams.get("department") || ""
  const startDateStr = searchParams.get("startDate")
  const endDateStr = searchParams.get("endDate")
  const page = Number.parseInt(searchParams.get("page") || "1")
  const limit = Number.parseInt(searchParams.get("limit") || "10")

  const startDate = startDateStr ? new Date(startDateStr) : undefined
  const endDate = endDateStr ? new Date(endDateStr) : undefined

  try {
    const awardService = new AwardService()
    const { awards, total } = await awardService.getAwards({
      search,
      company,
      department,
      startDate,
      endDate,
      page,
      limit,
    })

    return NextResponse.json({
      awards,
      pagination: {
        total,
        page,
        limit,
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
    const requiredFields = ["awardName", "employeeId", "employee", "company", "department", "awardDate"]
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    // Parse date string to Date object
    if (typeof data.awardDate === "string") {
      data.awardDate = new Date(data.awardDate)
    }

    const awardService = new AwardService()
    const award = await awardService.createAward(data as AwardInput)

    return NextResponse.json(award, { status: 201 })
  } catch (error) {
    console.error("Error in POST /api/admin/awards:", error)
    return NextResponse.json({ error: "Failed to create award" }, { status: 500 })
  }
}
