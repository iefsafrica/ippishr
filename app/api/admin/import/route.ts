import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { validateCSV } from "@/lib/csv-parser"
import { enhancedEmailService } from "@/app/admin/services/enhanced-email-service"

// Maximum file size: 20MB
const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB in bytes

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

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: "File size exceeds the maximum limit of 20MB",
        },
        { status: 400 },
      )
    }

    const fileContent = await file.text()

    // Define validation options based on the IPPIS schema
    const validationOptions = {
      requiredFields: ["Surname", "FirstName", "Email"],
      dateFields: ["DateOfBirth", "DateOfFirstAppointment"],
      emailFields: ["Email"],
      numericFields: ["PhoneNumber", "NextOfKinPhoneNumber", "AccountNumber"],
    }

    // Validate the CSV content
    const validationResult = validateCSV(fileContent, validationOptions)

    // If this is just validation, return the validation results
    if (validateOnly) {
      return NextResponse.json({
        success: true,
        message: "CSV file is valid",
        totalRecords: validationResult.totalRecords,
        validRecords: validationResult.validRecordsCount,
        invalidRecords: validationResult.invalidRecordsCount,
        warnings: validationResult.warnings,
        missingFieldsByRecord: validationResult.missingFieldsByRecord,
      })
    }

    // Process and insert records
    const sql = neon(process.env.DATABASE_URL!)
    const result = await insertRecords(sql, validationResult.records)

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${result.totalProcessed} records`,
      data: {
        totalProcessed: result.totalProcessed,
        importedComplete: result.importedComplete,
        importedIncomplete: result.importedIncomplete,
        emailsSent: result.emailsSent,
        totalRecords: validationResult.totalRecords,
      },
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

// Update the insertRecords function to handle incomplete records and send emails
async function insertRecords(sql, records) {
  let totalProcessed = 0
  let importedComplete = 0
  let importedIncomplete = 0
  let emailsSent = 0

  // Sort records in descending order by surname (or any other field)
  const sortedRecords = [...records].sort((a, b) => {
    const surnameA = getField(a, ["surname", "lastname", "familyname"]) || ""
    const surnameB = getField(b, ["surname", "lastname", "familyname"]) || ""
    return surnameB.localeCompare(surnameA) // Descending order
  })

  for (const record of sortedRecords) {
    try {
      const surname = getField(record, ["surname", "lastname", "familyname"])
      const firstname = getField(record, ["firstname", "firstName", "givenname"])
      const email = getField(record, ["email"])
      const department = getField(record, ["department"])
      const position = getField(record, ["position", "rankposition"])

      // Skip if email is missing (should not happen due to validation)
      if (!email) {
        console.log(`Skipping record with missing email`)
        continue
      }

      // Check if email already exists in pending_employees
      const existingRecord = await sql`
        SELECT email FROM pending_employees WHERE email = ${email}
      `

      // Skip if email already exists
      if (existingRecord.length > 0) {
        console.log(`Skipping duplicate email: ${email}`)
        continue
      }

      // Generate a unique registration ID
      const registrationId = `REG-${Date.now()}-${Math.floor(Math.random() * 1000)}`

      // Create metadata from all fields except the ones we're explicitly using
      const metadata = { ...record }
      delete metadata.surname
      delete metadata.firstname
      delete metadata.email
      delete metadata.department
      delete metadata.position

      // Check for missing fields
      const missingFields = []
      const requiredFields = [
        "title",
        "phoneNumber",
        "dateOfBirth",
        "sex",
        "maritalStatus",
        "stateOfOrigin",
        "lga",
        "stateOfResidence",
        "address",
        "rankPosition",
        "department",
        "organization",
        "employmentType",
        "dateOfFirstAppointment",
        "bankName",
        "accountNumber",
      ]

      for (const field of requiredFields) {
        const value = getField(record, [field, field.toLowerCase(), camelToSnake(field), snakeToCamel(field)])
        if (!value) {
          missingFields.push(field)
        }
      }

      // Insert into pending_employees
      await sql`
        INSERT INTO pending_employees (
          registration_id,
          surname,
          firstname,
          email,
          department,
          position,
          status,
          source,
          missing_fields,
          metadata,
          created_at
        ) VALUES (
          ${registrationId},
          ${surname || "Unknown"},
          ${firstname || ""},
          ${email},
          ${department || null},
          ${position || null},
          'pending_approval',
          'import',
          ${missingFields.length > 0 ? JSON.stringify(missingFields) : null},
          ${JSON.stringify(metadata)},
          NOW()
        )
      `

      // Insert into registrations table for tracking
      await sql`
        INSERT INTO registrations (
          registration_id,
          status,
          submission_date,
          created_at
        ) VALUES (
          ${registrationId},
          'pending_approval',
          NOW(),
          NOW()
        )
      `

      totalProcessed++

      // If there are missing fields, send an email to the employee
      if (missingFields.length > 0) {
        importedIncomplete++

        try {
          // Send email with link to complete registration
          await enhancedEmailService.sendMissingInformationNotification(
            email,
            `${firstname || ""} ${surname || ""}`.trim(),
            registrationId,
            missingFields,
          )

          emailsSent++
        } catch (emailError) {
          console.error(`Failed to send email to ${email}:`, emailError)
        }
      } else {
        importedComplete++
      }
    } catch (error) {
      console.error(`Error inserting record:`, error, record)
      // Continue with next record
    }
  }

  return {
    totalProcessed,
    importedComplete,
    importedIncomplete,
    emailsSent,
  }
}

// Helper function to get field value with case-insensitive matching
function getField(record, possibleNames) {
  for (const name of possibleNames) {
    for (const key of Object.keys(record)) {
      if (key.toLowerCase() === name.toLowerCase()) {
        return record[key]
      }
    }
  }
  return null
}

// Helper functions for field name conversion
function camelToSnake(str) {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
}

function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}
