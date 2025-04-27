import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

// Generate a random registration ID
function generateRegistrationId() {
  const prefix = "REG"
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")
  return `${prefix}-${timestamp}-${random}`
}

// Generate mock data
function generateMockData(count = 20) {
  const departments = ["Finance", "HR", "IT", "Marketing", "Operations", "Sales", "R&D", "Legal"]
  const positions = ["Manager", "Specialist", "Analyst", "Assistant", "Director", "Coordinator"]
  const statuses = ["pending", "approved", "rejected"]
  const sources = ["online", "import", "manual"]

  return Array.from({ length: count }, (_, i) => {
    const firstName = ["John", "Jane", "Michael", "Emily", "David", "Sarah", "Robert", "Lisa"][
      Math.floor(Math.random() * 8)
    ]
    const lastName = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Miller", "Davis", "Wilson"][
      Math.floor(Math.random() * 8)
    ]
    const name = `${firstName} ${lastName}`
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`
    const department = departments[Math.floor(Math.random() * departments.length)]
    const position = `${department} ${positions[Math.floor(Math.random() * positions.length)]}`
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const source = sources[Math.floor(Math.random() * sources.length)]
    const submissionDate = new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000))

    return {
      id: i + 1,
      registrationId: generateRegistrationId(),
      name,
      email,
      department,
      position,
      status,
      source,
      submissionDate: submissionDate.toISOString(),
      createdAt: submissionDate.toISOString(),
      updatedAt: submissionDate.toISOString(),
    }
  })
}

export async function GET(request: Request) {
  console.log("GET /api/admin/pending/mock - Serving mock data")

  try {
    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    // Generate total dataset (50 records)
    const allData = generateMockData(50)
    const total = allData.length
    const totalPages = Math.ceil(total / limit)

    // Paginate the data
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedData = allData.slice(startIndex, endIndex)

    // Add a small delay to simulate network latency
    await new Promise((resolve) => setTimeout(resolve, 300))

    return NextResponse.json({
      success: true,
      data: {
        pendingEmployees: paginatedData,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
      isMockData: true,
    })
  } catch (error) {
    console.error("Error generating mock data:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate mock data",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
