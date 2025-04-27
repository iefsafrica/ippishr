import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    // Check if DATABASE_URL is defined
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          success: false,
          error: "DATABASE_URL environment variable is not defined",
          debug: {
            env: Object.keys(process.env).filter((key) => key.includes("DATABASE") || key.includes("POSTGRES")),
          },
        },
        { status: 500 },
      )
    }

    // Try to connect to the database
    console.log("Attempting to connect to database...")
    const sql = neon(process.env.DATABASE_URL)

    // Test connection with a simple query
    console.log("Testing database connection...")
    const connectionTest = await sql`SELECT 1 as connection_test`

    if (!connectionTest || !connectionTest[0] || connectionTest[0].connection_test !== 1) {
      return NextResponse.json(
        {
          success: false,
          error: "Database connection test failed",
          result: connectionTest,
        },
        { status: 500 },
      )
    }

    // Check if pending_employees table exists
    console.log("Checking if pending_employees table exists...")
    const tableCheck = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'pending_employees'
      );
    `

    const tableExists = tableCheck[0]?.exists === true

    if (!tableExists) {
      return NextResponse.json(
        {
          success: false,
          error: "pending_employees table does not exist",
          debug: {
            connection: "successful",
            tableCheck: tableCheck,
          },
        },
        { status: 404 },
      )
    }

    // Try to count records in the table
    console.log("Counting records in pending_employees table...")
    const countResult = await sql`SELECT COUNT(*) as count FROM pending_employees`
    const count = countResult[0]?.count || 0

    return NextResponse.json({
      success: true,
      message: "Database connection and table check successful",
      debug: {
        connection: "successful",
        tableExists: true,
        recordCount: count,
        databaseUrl: process.env.DATABASE_URL ? `${process.env.DATABASE_URL.substring(0, 15)}...` : "Not available",
      },
    })
  } catch (error) {
    console.error("Debug API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Database debug check failed",
        details: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
