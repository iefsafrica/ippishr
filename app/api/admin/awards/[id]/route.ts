import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const awardService = new AwardService()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid award ID" }, { status: 400 })
    }

    const award = await awardService.getAwardById(id)

    if (!award) {
      return NextResponse.json({ error: "Award not found" }, { status: 404 })
    }

    return NextResponse.json({ award })
  } catch (error) {
    console.error("Error fetching award:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch award" },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const awardService = new AwardService()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid award ID" }, { status: 400 })
    }

    const data = await request.json()

    // Convert employee_id to number if it's a string
    if (data.employee_id && typeof data.employee_id === "string") {
      data.employee_id = Number.parseInt(data.employee_id)
    }

    // Convert cash_price to number if it's a string and not empty
    if (data.cash_price && typeof data.cash_price === "string") {
      data.cash_price = Number.parseFloat(data.cash_price)
    }

    const award = await awardService.updateAward(id, data)
    return NextResponse.json({ award })
  } catch (error) {
    console.error("Error updating award:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update award" },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const awardService = new AwardService()
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid award ID" }, { status: 400 })
    }

    await awardService.deleteAward(id)
    return NextResponse.json({ message: "Award deleted successfully" })
  } catch (error) {
    console.error("Error deleting award:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete award" },
      { status: 500 },
    )
  }
}
