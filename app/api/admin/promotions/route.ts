import { type NextRequest, NextResponse } from "next/server"
import { promotionService } from "@/app/admin/services/promotion-service"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search") || undefined
    const dateFrom = searchParams.get("dateFrom") || undefined
    const dateTo = searchParams.get("dateTo") || undefined
    const company = searchParams.get("company") || undefined

    // Get promotions with filters
    const promotions = await promotionService.getPromotions({
      search,
      dateFrom,
      dateTo,
      company,
    })

    return NextResponse.json(promotions)
  } catch (error) {
    console.error("Error in GET /api/admin/promotions:", error)
    return NextResponse.json({ error: "Failed to fetch promotions" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get request body
    const data = await request.json()

    // Validate required fields
    const requiredFields = ["employeeId", "employee", "company", "promotionTitle", "previousPosition", "date"]
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    // Add created by information from session
    data.createdBy = session.user?.email || "admin"

    // Create promotion
    const promotion = await promotionService.createPromotion(data)

    return NextResponse.json(promotion, { status: 201 })
  } catch (error) {
    console.error("Error in POST /api/admin/promotions:", error)
    return NextResponse.json({ error: "Failed to create promotion" }, { status: 500 })
  }
}
