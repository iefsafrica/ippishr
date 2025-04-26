import { NextResponse } from "next/server"
import { sql } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

export async function POST() {
  try {
    // Read the SQL file
    const sqlFilePath = path.join(process.cwd(), "database", "pending-employees-schema.sql")
    const sqlQuery = fs.readFileSync(sqlFilePath, "utf8")

    // Execute the SQL query
    await sql.query(sqlQuery)

    return NextResponse.json({
      success: true,
      message: "Pending employees table created successfully",
    })
  } catch (error) {
    console.error("Error creating pending employees table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create pending employees table",
      },
      { status: 500 },
    )
  }
}
