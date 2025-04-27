import { type NextRequest, NextResponse } from "next/server"
import { parse } from "csv-parse/sync"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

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
    const nameField = headers.find(
      (h) => h === "name" || h === "fullname" || h === "employee name" || h === "employeename",
    )
    const emailField = headers.find((h) => h === "email" || h === "email address" || h === "emailaddress")

    const missingFields = []
    if (!nameField) missingFields.push("name")
    if (!emailField) missingFields.push("email")

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `CSV file is missing required fields: ${missingFields.join(", ")}. Found columns: ${headers.join(", ")}`,
          errors: [`Missing required columns: ${missingFields.join(", ")}`],
        },
        { status: 400 },
      )
    }

    // Validate each record
    let validRecords = 0
    const warnings = []
    const errors = []

    for (let i = 0; i < records.length; i++) {
      const record = records[i]
      let isValid = true

      // Check required fields have values
      if (!record[nameField] || record[nameField].trim() === "") {
        isValid = false
        warnings.push(`Row ${i + 2}: Missing value for required field "name"`)
      }

      if (!record[emailField] || record[emailField].trim() === "") {
        isValid = false
        warnings.push(`Row ${i + 2}: Missing value for required field "email"`)
      }

      // Check email format
      if (record[emailField] && !isValidEmail(record[emailField])) {
        isValid = false
        warnings.push(`Row ${i + 2}: Invalid email format "${record[emailField]}"`)
      }

      if (isValid) {
        validRecords++
      }
    }

    return NextResponse.json({
      success: validRecords > 0,
      message:
        validRecords === records.length
          ? "All records are valid"
          : `${validRecords} out of ${records.length} records are valid`,
      totalRecords: records.length,
      validRecords: validRecords,
      errors: errors,
      warnings: warnings,
    })
  } catch (error) {
    console.error("Error validating CSV:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to validate CSV file",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

// Helper function to validate email format
function isValidEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}
