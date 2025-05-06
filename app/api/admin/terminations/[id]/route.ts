import { type NextRequest, NextResponse } from "next/server"
import { terminationService } from "@/app/admin/services/termination-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 })
    }

    const result = await terminationService.getTerminationById(id)
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error fetching termination:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 })
    }

    const body = await request.json()
    const result = await terminationService.updateTermination(id, body)
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error updating termination:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 })
    }

    const result = await terminationService.deleteTermination(id)
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error deleting termination:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
