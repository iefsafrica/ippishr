import { NextResponse } from "next/server"
import { validateCSV } from "@/lib/csv-parser"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: "No file provided",
        },
        { status: 400 },
      )
    }

    // Check file type
    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      return NextResponse.json(
        {
          success: false,
          error: "Only CSV files are accepted",
        },
        { status: 400 },
      )
    }

    // Check file size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          error: "File size exceeds the maximum limit of 20MB",
        },
        { status: 400 },
      )
    }

    // Read and parse CSV file
    const fileContent = await file.text()

    // Required fields for validation
    const requiredFields = [
      "BVN",
      "NIN",
      "Title",
      "Surname",
      "FirstName",
      "PhoneNumber",
      "Email",
      "DateOfBirth",
      "Sex",
      "MaritalStatus",
      "StateOfOrigin",
      "LGA",
      "EmploymentIdNo",
      "ServiceNo",
      "FileNo",
      "RankPosition",
      "Department",
    ]

    // Date fields that need validation
    const dateFields = ["DateOfBirth", "DateOfFirstAppointment"]

    // Email fields that need validation
    const emailFields = ["Email"]

    // Validate the CSV content
    const validationResult = validateCSV(fileContent, {
      requiredFields,
      dateFields,
      emailFields,
    })

    return NextResponse.json({
      success: validationResult.success,
      errors: validationResult.errors,
      warnings: validationResult.warnings,
      totalRecords: validationResult.totalRecords,
      validRecords: validationResult.validRecordsCount,
      invalidRecords: validationResult.invalidRecordsCount,
      missingFieldsByRecord: validationResult.missingFieldsByRecord,
    })
  } catch (error) {
    console.error("CSV validation error:", error)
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
