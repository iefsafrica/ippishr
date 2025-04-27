import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@neondatabase/serverless"
import { parse } from "csv-parse/sync"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const validateOnly = formData.get("validate") === "true"

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 })
    }

    // Check file type
    if (!file.name.endsWith(".csv")) {
      return NextResponse.json({ success: false, error: "Only CSV files are supported" }, { status: 400 })
    }

    // Read and parse the CSV file
    const fileContent = await file.text()
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    })

    if (records.length === 0) {
      return NextResponse.json({ success: false, error: "CSV file is empty" }, { status: 400 })
    }

    // Validate required fields
    const requiredFields = ["name", "email"]
    const missingFields = []

    for (const field of requiredFields) {
      if (!records[0][field]) {
        missingFields.push(field)
      }
    }

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `CSV file is missing required fields: ${missingFields.join(", ")}`,
        },
        { status: 400 },
      )
    }

    // If this is just validation, return success
    if (validateOnly) {
      return NextResponse.json({
        success: true,
        message: "CSV file is valid",
        totalRecords: records.length,
        validRecords: records.length,
      })
    }

    // Insert records into the pending_employees table
    const insertedCount = await insertPendingEmployees(records)

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${insertedCount} employees`,
      data: {
        totalRecords: records.length,
        importedRecords: insertedCount,
      },
    })
  } catch (error) {
    console.error("Error importing employees:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to import employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

async function insertPendingEmployees(records: any[]) {
  let insertedCount = 0

  for (const record of records) {
    try {
      // Map CSV fields to database fields
      const name = record.name || ""
      const email = record.email || ""
      const department = record.department || ""
      const position = record.position || record.job_title || ""

      // Insert into pending_employees table
      await sql`
        INSERT INTO pending_employees (
          name, 
          email, 
          department, 
          position, 
          status, 
          source
        ) VALUES (${name}, ${email}, ${department}, ${position}, 'pending_approval', 'import')
      `

      insertedCount++
    } catch (error) {
      console.error(`Error inserting record: ${JSON.stringify(record)}`, error)
      // Continue with the next record
    }
  }

  return insertedCount
}
