import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { parse } from "csv-parse/sync"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const validateOnly = formData.get("validate") === "true"

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 })
    }

    // Check file type
    if (!file.name.endsWith(".csv")) {
      return NextResponse.json({ success: false, error: "Only CSV files are supported" }, { status: 400 })
    }

    const fileContent = await file.text()
    let records
    try {
      records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      })
    } catch (parseError) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to parse CSV file. Please check the format.",
          details: parseError instanceof Error ? parseError.message : String(parseError),
        },
        { status: 400 },
      )
    }

    if (records.length === 0) {
      return NextResponse.json({ success: false, error: "CSV file is empty" }, { status: 400 })
    }

    // Validate required fields
    const missingRequiredFields = []

    // Check for surname field (could be named surname, lastName, or familyName)
    const hasSurname = records.every(
      (record) =>
        record.surname !== undefined ||
        record.Surname !== undefined ||
        record.lastName !== undefined ||
        record.LastName !== undefined ||
        record.familyName !== undefined ||
        record.FamilyName !== undefined,
    )

    if (!hasSurname) missingRequiredFields.push("Surname")

    // Check for firstname field (could be named firstname, firstName, or givenName)
    const hasFirstname = records.every(
      (record) =>
        record.firstname !== undefined ||
        record.Firstname !== undefined ||
        record.firstName !== undefined ||
        record.FirstName !== undefined ||
        record.givenName !== undefined ||
        record.GivenName !== undefined,
    )

    if (!hasFirstname) missingRequiredFields.push("FirstName")

    // Check for email field
    const hasEmail = records.every((record) => record.email !== undefined || record.Email !== undefined)

    if (!hasEmail) missingRequiredFields.push("Email")

    if (missingRequiredFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Missing required fields: ${missingRequiredFields.join(", ")}`,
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

    // Process and insert records
    const sql = neon(process.env.DATABASE_URL!)
    const insertedCount = await insertRecords(sql, records)

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${insertedCount} records`,
    })
  } catch (error) {
    console.error("Error importing CSV:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to import CSV",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

async function insertRecords(sql, records) {
  let insertedCount = 0

  for (const record of records) {
    try {
      // Extract fields with case-insensitive matching
      const getField = (possibleNames) => {
        for (const name of possibleNames) {
          for (const key of Object.keys(record)) {
            if (key.toLowerCase() === name.toLowerCase()) {
              return record[key]
            }
          }
        }
        return null
      }

      const surname = getField(["surname", "lastname", "familyname"])
      const firstname = getField(["firstname", "firstName", "givenname"])
      const email = getField(["email"])
      const department = getField(["department"])
      const position = getField(["position"])

      // Create metadata from all fields except the ones we're explicitly using
      const metadata = { ...record }

      // Insert into database with the new columns
      await sql`
        INSERT INTO pending_employees (
          surname,
          firstname,
          email,
          department,
          position,
          status,
          source,
          metadata
        ) VALUES (
          ${surname || "Unknown"},
          ${firstname || ""},
          ${email},
          ${department || null},
          ${position || null},
          'pending_approval',
          'import',
          ${JSON.stringify(metadata)}
        )
      `

      insertedCount++
    } catch (error) {
      console.error(`Error inserting record:`, error, record)
      // Continue with next record
    }
  }

  return insertedCount
}
