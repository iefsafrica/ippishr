import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

// Mock data for when the real API fails
const mockPendingEmployees = [
  {
    id: "1",
    registrationId: "REG-2023-001",
    name: "John Doe",
    email: "john.doe@example.com",
    department: "Human Resources",
    position: "HR Manager",
    status: "pending_approval",
    submissionDate: new Date().toISOString(),
    source: "form",
  },
  {
    id: "2",
    registrationId: "REG-2023-002",
    name: "Jane Smith",
    email: "jane.smith@example.com",
    department: "Finance",
    position: "Accountant",
    status: "document_verification",
    submissionDate: new Date(Date.now() - 86400000).toISOString(),
    source: "import",
  },
  {
    id: "3",
    registrationId: "REG-2023-003",
    name: "Michael Johnson",
    email: "michael.johnson@example.com",
    department: "IT",
    position: "System Administrator",
    status: "data_incomplete",
    submissionDate: new Date(Date.now() - 172800000).toISOString(),
    source: "form",
  },
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = Number.parseInt(searchParams.get("page") || "1")
  const limit = Number.parseInt(searchParams.get("limit") || "10")

  // Return mock data
  return NextResponse.json({
    success: true,
    data: {
      pendingEmployees: mockPendingEmployees,
      pagination: {
        page,
        limit,
        total: mockPendingEmployees.length,
        totalPages: 1,
      },
    },
    isMockData: true,
  })
}
