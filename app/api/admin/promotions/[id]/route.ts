import { type NextRequest, NextResponse } from "next/server"
import { promotionService } from "@/app/admin/services/promotion-service"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"

interface Params {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params
    const promotion = await promotionService.getPromotionById(id)

    if (!promotion) {
      return NextResponse.json({ error: "Promotion not found" }, { status: 404 })
    }

    return NextResponse.json(promotion)
  } catch (error) {
    console.error(`Error in GET /api/admin/promotions/${params.id}:`, error)
    return NextResponse.json({ error: "Failed to fetch promotion" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params
    const data = await request.json()

    // Update promotion
    const promotion = await promotionService.updatePromotion(id, data)

    return NextResponse.json(promotion)
  } catch (error) {
    console.error(`Error in PUT /api/admin/promotions/${params.id}:`, error)
    return NextResponse.json({ error: "Failed to update promotion" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params
    const success = await promotionService.deletePromotion(id)

    if (!success) {
      return NextResponse.json({ error: "Promotion not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(`Error in DELETE /api/admin/promotions/${params.id}:`, error)
    return NextResponse.json({ error: "Failed to delete promotion" }, { status: 500 })
  }
}
