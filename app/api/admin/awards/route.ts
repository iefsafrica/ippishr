import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest) {
  try {
    const awardService = new AwardService()
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || undefined
    const company = searchParams.get("company") || undefined
    const department = searchParams.get("department") || undefined
    const startDate = searchParams.get("startDate") || undefined
    const endDate = searchParams.get("endDate") || undefined

    const result = await awardService.getAwards(page, limit, search, company, department, startDate, endDate)
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error fetching awards:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch awards" },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const awardService = new AwardService()
    const data = await request.json()

    // Validate required fields
    const requiredFields = ["award_name", "employee_id", "employee_name", "company", "department", "award_date"]
    const missingFields = requiredFields.filter((field) => !data[field])

    if (missingFields.length > 0) {
      return NextResponse.json({ error: `Missing required fields: ${missingFields.join(", ")}` }, { status: 400 })
    }

    // Convert employee_id to number if it's a string
    if (typeof data.employee_id === "string") {
      data.employee_id = Number.parseInt(data.employee_id)
    }

    // Convert cash_price to number if it's a string and not empty
    if (data.cash_price && typeof data.cash_price === "string") {
      data.cash_price = Number.parseFloat(data.cash_price)
    }

    const award = await awardService.createAward(data)
    return NextResponse.json({ award }, { status: 201 })
  } catch (error) {
    console.error("Error creating award:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create award" },
      { status: 500 },
    )
  }
}
