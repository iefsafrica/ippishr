import { type NextRequest, NextResponse } from "next/server"
import { promotionService } from "@/app/admin/services/promotion-service"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"

interface Params {
  params: {
    employeeId: string
  }
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { employeeId } = params
    const promotions = await promotionService.getPromotionsByEmployeeId(employeeId)

    return NextResponse.json(promotions)
  } catch (error) {
    console.error(`Error in GET /api/admin/promotions/employee/${params.employeeId}:`, error)
    return NextResponse.json({ error: "Failed to fetch employee promotions" }, { status: 500 })
  }
}
