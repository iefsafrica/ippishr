import { NextResponse } from "next/server"
import { db, generateId } from "@/lib/db"
import { parse } from "csv-parse/sync"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json(
        {
          error: "No file provided",
        },
        { status: 400 },
      )
    }

    // Check file type
    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      return NextResponse.json(
        {
          error: "Only CSV files are accepted",
        },
        { status: 400 },
      )
    }

    // Check file size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json(
        {
          error: "File size exceeds the maximum limit of 20MB",
        },
        { status: 400 },
      )
    }

    // Read and parse CSV file
    const fileContent = await file.text()
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    })

    // Validate required fields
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

    let validRecords = 0
    let invalidRecords = 0
    const pendingEmployees = []
    const emailsSent = []

    // Process each record
    for (const record of records) {
      // Check required fields
      const missingFields = []
      for (const field of requiredFields) {
        if (!record[field] || record[field].trim() === "") {
          missingFields.push(field.toLowerCase())
        }
      }

      // Generate registration ID
      const registrationId = generateId("REG")

      // Create registration record
      await db.execute(`
        INSERT INTO registrations (
          registration_id,
          status,
          current_step,
          source,
          created_at,
          updated_at
        )
        VALUES (
          '${registrationId}',
          'pending_approval',
          'submitted',
          'import',
          CURRENT_TIMESTAMP,
          CURRENT_TIMESTAMP
        )
      `)

      // Create verification data
      await db.execute(`
        INSERT INTO verification_data (
          registration_id,
          bvn,
          bvn_verified,
          nin,
          nin_verified,
          verification_date
        )
        VALUES (
          '${registrationId}',
          '${record.BVN || ""}',
          ${record.BVN ? "TRUE" : "FALSE"},
          '${record.NIN || ""}',
          ${record.NIN ? "TRUE" : "FALSE"},
          CURRENT_TIMESTAMP
        )
      `)

      // Create personal info
      await db.execute(`
        INSERT INTO personal_info (
          registration_id,
          title,
          surname,
          first_name,
          other_names,
          phone_number,
          email,
          date_of_birth,
          sex,
          marital_status,
          state_of_origin,
          lga,
          state_of_residence,
          address_state_of_residence,
          next_of_kin_name,
          next_of_kin_relationship,
          next_of_kin_phone_number,
          next_of_kin_address
        )
        VALUES (
          '${registrationId}',
          '${record.Title || ""}',
          '${record.Surname || ""}',
          '${record.FirstName || ""}',
          '${record.OtherNames || ""}',
          '${record.PhoneNumber || ""}',
          '${record.Email || ""}',
          ${record.DateOfBirth ? `'${record.DateOfBirth}'` : "NULL"},
          '${record.Sex || ""}',
          '${record.MaritalStatus || ""}',
          '${record.StateOfOrigin || ""}',
          '${record.LGA || ""}',
          '${record.StateOfResidence || record.StateOfOrigin || ""}',
          '${record.AddressStateOfResidence || ""}',
          '${record.NextOfKinName || ""}',
          '${record.NextOfKinRelationship || ""}',
          '${record.NextOfKinPhoneNumber || ""}',
          '${record.NextOfKinAddress || ""}'
        )
      `)

      // Create employment info
      await db.execute(`
        INSERT INTO employment_info (
          registration_id,
          employment_id_no,
          service_no,
          file_no,
          rank_position,
          department,
          organization,
          employment_type,
          probation_period,
          work_location,
          date_of_first_appointment,
          gl,
          step,
          salary_structure,
          cadre,
          name_of_bank,
          account_number,
          pfa_name,
          rsapin,
          educational_background,
          certifications
        )
        VALUES (
          '${registrationId}',
          '${record.EmploymentIdNo || ""}',
          '${record.ServiceNo || ""}',
          '${record.FileNo || ""}',
          '${record.RankPosition || ""}',
          '${record.Department || ""}',
          '${record.Organization || ""}',
          '${record.EmploymentType || "Permanent"}',
          '${record.ProbationPeriod || "None"}',
          '${record.WorkLocation || ""}',
          ${record.DateOfFirstAppointment ? `'${record.DateOfFirstAppointment}'` : "NULL"},
          '${record.GL || ""}',
          '${record.Step || ""}',
          '${record.SalaryStructure || ""}',
          '${record.Cadre || ""}',
          '${record.NameOfBank || ""}',
          '${record.AccountNumber || ""}',
          '${record.PFAName || ""}',
          '${record.RSAPIN || ""}',
          '${record.EducationalBackground || ""}',
          '${record.Certifications || ""}'
        )
      `)

      // Add to history
      await db.execute(`
        INSERT INTO registration_history (
          registration_id,
          action,
          details,
          performed_by
        )
        VALUES (
          '${registrationId}',
          'imported',
          'Employee imported from CSV',
          'Admin'
        )
      `)

      // Track if record is valid or invalid
      if (missingFields.length > 0) {
        invalidRecords++

        // Add missing fields to registration
        await db.execute(`
          UPDATE registrations
          SET missing_fields = '${JSON.stringify(missingFields)}'
          WHERE registration_id = '${registrationId}'
        `)

        // In a real app, send email to employee to complete missing fields
        emailsSent.push({
          to: record.Email,
          subject: "Complete Your IPPIS Registration",
          message: `Please complete your IPPIS registration by providing the following missing information: ${missingFields.join(", ")}`,
        })
      } else {
        validRecords++
      }

      // Add to pending employees list
      pendingEmployees.push({
        id: registrationId,
        name: `${record.Title} ${record.FirstName} ${record.Surname}`,
        email: record.Email,
        department: record.Department,
        position: record.RankPosition,
        status: missingFields.length > 0 ? "data_incomplete" : "pending_approval",
        source: "import",
        submissionDate: new Date().toISOString(),
        missingFields: missingFields.length > 0 ? missingFields : undefined,
      })
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${records.length} records`,
      totalRecords: records.length,
      validRecords,
      invalidRecords,
      pendingEmployees,
      emailsSent,
    })
  } catch (error) {
    console.error("Import employees error:", error)
    return NextResponse.json(
      {
        error: "Failed to import employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
