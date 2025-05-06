import { type NextRequest, NextResponse } from "next/server"
import { TerminationService } from "@/app/admin/services/termination-service"

const terminationService = new TerminationService()

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid ID format" }, { status: 400 })
    }

    const termination = await terminationService.getTerminationById(id)

    if (!termination) {
      return NextResponse.json({ error: "Termination not found" }, { status: 404 })
    }

    return NextResponse.json({ termination })
  } catch (error) {
    console.error(`Error fetching termination with id ${params.id}:`, error)
    return NextResponse.json(
      { error: "Failed to fetch termination", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid ID format" }, { status: 400 })
    }

    const data = await request.json()
    const termination = await terminationService.updateTermination(id, data)

    if (!termination) {
      return NextResponse.json({ error: "Termination not found" }, { status: 404 })
    }

    return NextResponse.json({ termination })
  } catch (error) {
    console.error(`Error updating termination with id ${params.id}:`, error)
    return NextResponse.json(
      { error: "Failed to update termination", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid ID format" }, { status: 400 })
    }

    const success = await terminationService.deleteTermination(id)

    if (!success) {
      return NextResponse.json({ error: "Failed to delete termination" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(`Error deleting termination with id ${params.id}:`, error)
    return NextResponse.json(
      { error: "Failed to delete termination", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}
