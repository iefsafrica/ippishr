import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid award ID" }, { status: 400 })
    }

    const awardService = new AwardService()
    const award = await awardService.getAwardById(id)

    if (!award) {
      return NextResponse.json({ error: "Award not found" }, { status: 404 })
    }

    return NextResponse.json(award)
  } catch (error) {
    console.error(`Error in GET /api/admin/awards/${params.id}:`, error)
    return NextResponse.json({ error: "Failed to fetch award" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid award ID" }, { status: 400 })
    }

    const data = await request.json()
    const awardService = new AwardService()
    const award = await awardService.updateAward(id, data)

    if (!award) {
      return NextResponse.json({ error: "Award not found" }, { status: 404 })
    }

    return NextResponse.json(award)
  } catch (error) {
    console.error(`Error in PUT /api/admin/awards/${params.id}:`, error)
    return NextResponse.json({ error: "Failed to update award" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid award ID" }, { status: 400 })
    }

    const awardService = new AwardService()
    const success = await awardService.deleteAward(id)

    if (!success) {
      return NextResponse.json({ error: "Award not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(`Error in DELETE /api/admin/awards/${params.id}:`, error)
    return NextResponse.json({ error: "Failed to delete award" }, { status: 500 })
  }
}
