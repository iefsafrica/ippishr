import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Read the SQL file
    const sqlFilePath = path.join(process.cwd(), "database", "promotions-schema.sql")
    const sqlContent = fs.readFileSync(sqlFilePath, "utf8")

    // Connect to the database
    const sql = neon(process.env.DATABASE_URL!)

    // Execute the SQL
    await sql(sqlContent)

    return NextResponse.json({ success: true, message: "Promotions table created successfully" })
  } catch (error) {
    console.error("Error setting up promotions table:", error)
    return NextResponse.json({ error: "Failed to set up promotions table" }, { status: 500 })
  }
}
