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

    // Get the column headers from the first record
    const headers = Object.keys(records[0]).map((h) => h.toLowerCase())
    console.log("CSV headers:", headers)

    // Check for required fields with flexible naming
    const surnameField = headers.find((h) => h === "surname" || h === "lastname" || h === "familyname")
    const firstNameField = headers.find(
      (h) => h === "firstname" || h === "givenname" || h === "first name" || h === "first_name",
    )
    const emailField = headers.find((h) => h === "email" || h === "email address" || h === "emailaddress")

    if (!surnameField || !firstNameField || !emailField) {
      const missing = []
      if (!surnameField) missing.push("Surname")
      if (!firstNameField) missing.push("FirstName")
      if (!emailField) missing.push("Email")

      return NextResponse.json(
        {
          success: false,
          error: `CSV file is missing required fields: ${missing.join(", ")}. Found columns: ${headers.join(", ")}`,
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
    const insertedCount = await insertPendingEmployees(records, surnameField, firstNameField, emailField)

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

async function insertPendingEmployees(
  records: any[],
  surnameField: string,
  firstNameField: string,
  emailField: string,
) {
  let insertedCount = 0

  for (const record of records) {
    try {
      // Map CSV fields to database fields with flexible naming
      const surname = record[surnameField] || ""
      const firstName = record[firstNameField] || ""
      const email = record[emailField] || ""

      // Combine surname and firstname for the name field
      const name = `${surname}, ${firstName}`

      // Look for department field with flexible naming
      const departmentField = Object.keys(record).find(
        (k) => k.toLowerCase() === "department" || k.toLowerCase() === "dept",
      )
      const department = departmentField ? record[departmentField] : ""

      // Look for position field with flexible naming
      const positionField = Object.keys(record).find(
        (k) =>
          k.toLowerCase() === "position" ||
          k.toLowerCase() === "job title" ||
          k.toLowerCase() === "jobtitle" ||
          k.toLowerCase() === "title" ||
          k.toLowerCase() === "role" ||
          k.toLowerCase() === "rankposition",
      )
      const position = positionField ? record[positionField] : ""

      // Extract additional fields from the full CSV template
      const metadata: Record<string, any> = {}

      // Add surname and firstname to metadata explicitly
      metadata["Surname"] = surname
      metadata["FirstName"] = firstName

      // Process all fields in the record
      for (const [key, value] of Object.entries(record)) {
        if (
          key !== surnameField &&
          key !== firstNameField &&
          key !== emailField &&
          key !== departmentField &&
          key !== positionField
        ) {
          metadata[key] = value
        }
      }

      // Insert into pending_employees table
      await sql`
        INSERT INTO pending_employees (
          name, 
          email, 
          department, 
          position, 
          status, 
          source,
          metadata
        ) VALUES (
          ${name}, 
          ${email}, 
          ${department}, 
          ${position}, 
          'pending_approval', 
          'import',
          ${JSON.stringify(metadata)}
        )
      `

      insertedCount++
    } catch (error) {
      console.error(`Error inserting record:`, error)
      // Continue with the next record
    }
  }

  return insertedCount
}
