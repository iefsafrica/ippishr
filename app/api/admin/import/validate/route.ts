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
    const warnings = []
    const errors = []

    // Check if required fields exist in the header
    for (const field of requiredFields) {
      if (!Object.keys(records[0]).includes(field)) {
        missingFields.push(field)
      }
    }

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `CSV file is missing required fields: ${missingFields.join(", ")}`,
          errors: [`Missing required columns: ${missingFields.join(", ")}`],
        },
        { status: 400 },
      )
    }

    // Validate each record
    let validRecords = 0
    for (let i = 0; i < records.length; i++) {
      const record = records[i]
      let isValid = true

      // Check required fields have values
      for (const field of requiredFields) {
        if (!record[field] || record[field].trim() === "") {
          isValid = false
          warnings.push(`Row ${i + 2}: Missing value for required field "${field}"`)
        }
      }

      // Check email format
      if (record.email && !isValidEmail(record.email)) {
        isValid = false
        warnings.push(`Row ${i + 2}: Invalid email format "${record.email}"`)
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
