import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { db } from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)

    // Verify the user has permission to access this profile
    const session = request.headers.get("authorization")
    // In a real app, verify the session and check permissions

    const user = await db.query.adminUsers.findFirst({
      where: (users, { eq }) => eq(users.id, userId),
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error("Error fetching user profile:", error)
    return NextResponse.json({ error: "Failed to fetch user profile" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)
    const { email, fullName } = await request.json()

    // Verify the user has permission to update this profile
    const session = request.headers.get("authorization")
    // In a real app, verify the session and check permissions

    // Update the user profile
    const sql = neon(process.env.DATABASE_URL!)

    const result = await sql`
      UPDATE admin_users
      SET 
        email = COALESCE(${email}, email),
        full_name = COALESCE(${fullName}, full_name),
        updated_at = NOW()
      WHERE id = ${userId}
      RETURNING id, username, email, full_name as "fullName", role, created_at as "createdAt", updated_at as "updatedAt"
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ user: result[0] })
  } catch (error) {
    console.error("Error updating user profile:", error)
    return NextResponse.json({ error: "Failed to update user profile" }, { status: 500 })
  }
}
