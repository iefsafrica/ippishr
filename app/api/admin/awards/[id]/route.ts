import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const awardId = params.id

  try {
    const awardService = new AwardService()
    const award = await awardService.getAwardById(awardId)

    if (!award) {
      return NextResponse.json({ error: "Award not found" }, { status: 404 })
    }

    return NextResponse.json(award)
  } catch (error) {
    console.error(`Error in GET /api/admin/awards/${awardId}:`, error)
    return NextResponse.json({ error: "Failed to fetch award" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const awardId = params.id

  try {
    const data = await request.json()

    // Parse date string to Date object if present
    if (data.awardDate && typeof data.awardDate === "string") {
      data.awardDate = new Date(data.awardDate)
    }

    const awardService = new AwardService()
    const award = await awardService.updateAward(awardId, data)

    if (!award) {
      return NextResponse.json({ error: "Award not found" }, { status: 404 })
    }

    return NextResponse.json(award)
  } catch (error) {
    console.error(`Error in PUT /api/admin/awards/${awardId}:`, error)
    return NextResponse.json({ error: "Failed to update award" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const awardId = params.id

  try {
    const awardService = new AwardService()
    const success = await awardService.deleteAward(awardId)

    if (!success) {
      return NextResponse.json({ error: "Award not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(`Error in DELETE /api/admin/awards/${awardId}:`, error)
    return NextResponse.json({ error: "Failed to delete award" }, { status: 500 })
  }
}
