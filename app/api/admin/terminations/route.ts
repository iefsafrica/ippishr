import { type NextRequest, NextResponse } from "next/server"
import { terminationService } from "@/app/admin/services/termination-service"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("query")

  try {
    if (query) {
      const result = await terminationService.searchTerminations(query)
      return NextResponse.json(result)
    } else {
      const result = await terminationService.getAllTerminations()
      return NextResponse.json(result)
    }
  } catch (error) {
    console.error("Error in terminations API:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = await terminationService.createTermination(body)
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error creating termination:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
