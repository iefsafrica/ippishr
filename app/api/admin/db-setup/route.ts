import { NextResponse } from "next/server"
import { pool } from "@/lib/db-connection"
import * as fs from "fs"
import * as path from "path"

// This is an admin-only endpoint to set up the admin database
export async function POST(request: Request) {
  try {
    // Check for admin authorization
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]

    // In a real app, you would validate this token against your admin tokens
    if (token !== process.env.ADMIN_SETUP_TOKEN) {
      return NextResponse.json({ error: "Invalid token" }, { status: 403 })
    }

    // Read and execute the admin schema SQL
    const adminSchemaPath = path.join(process.cwd(), "database", "admin-schema.sql")
    const passwordResetSchemaPath = path.join(process.cwd(), "database", "password-reset-schema.sql")

    if (fs.existsSync(adminSchemaPath)) {
      const adminSchema = fs.readFileSync(adminSchemaPath, "utf8")

      // Execute the SQL directly with the pool
      await pool.query(adminSchema)

      // Log the successful setup
      console.log("Admin database setup completed successfully")

      // Set up password reset schema if it exists
      if (fs.existsSync(passwordResetSchemaPath)) {
        const passwordResetSchema = fs.readFileSync(passwordResetSchemaPath, "utf8")
        await pool.query(passwordResetSchema)
        console.log("Password reset schema setup completed successfully")
      }

      // Add a record to the activity log if it exists
      try {
        await pool.query(`
          INSERT INTO activities (action_type, description, performed_by)
          VALUES ('ADMIN_SETUP', 'Admin database initialized', 'system')
        `)
      } catch (error) {
        // If the activities table doesn't exist yet, just continue
        console.log("Note: Could not log to activities table (may not exist yet)")
      }

      return NextResponse.json({
        success: true,
        message: "Admin database setup completed successfully",
      })
    } else {
      return NextResponse.json(
        {
          error: "Admin schema file not found",
          path: adminSchemaPath,
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Admin database setup error:", error)
    return NextResponse.json(
      {
        error: "Failed to set up admin database",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
