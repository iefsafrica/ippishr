import { NextResponse } from "next/server"
import { validateCSV } from "@/lib/csv-parser"
import { neon } from "@neondatabase/serverless"
import { generateId } from "@/lib/db"

// Enable dynamic route for better debugging
export const dynamic = "force-dynamic"

// Initialize the database connection
const sql = neon(process.env.DATABASE_URL!)

// Helper function to ensure tables exist
async function ensureTablesExist() {
  // Check if registrations table exists
  const tableExists = await sql`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_name = 'registrations'
    );
  `

  if (!tableExists[0].exists) {
    // Create necessary tables if they don't exist
    await sql`
      CREATE TABLE IF NOT EXISTS registrations (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(50) UNIQUE NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        current_step VARCHAR(50) NOT NULL DEFAULT 'verification',
        source VARCHAR(50) NOT NULL DEFAULT 'form',
        declaration BOOLEAN DEFAULT FALSE,
        missing_fields JSONB,
        submitted_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS verification_data (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(50) UNIQUE NOT NULL REFERENCES registrations(registration_id) ON DELETE CASCADE,
        bvn VARCHAR(50),
        bvn_verified BOOLEAN DEFAULT FALSE,
        nin VARCHAR(50),
        nin_verified BOOLEAN DEFAULT FALSE,
        verification_date TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS personal_info (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(50) UNIQUE NOT NULL REFERENCES registrations(registration_id) ON DELETE CASCADE,
        title VARCHAR(20),
        surname VARCHAR(100),
        first_name VARCHAR(100),
        other_names VARCHAR(100),
        phone_number VARCHAR(20),
        email VARCHAR(100),
        date_of_birth DATE,
        sex VARCHAR(10),
        marital_status VARCHAR(20),
        state_of_origin VARCHAR(50),
        lga VARCHAR(50),
        state_of_residence VARCHAR(50),
        address_state_of_residence TEXT,
        next_of_kin_name VARCHAR(100),
        next_of_kin_relationship VARCHAR(50),
        next_of_kin_phone_number VARCHAR(20),
        next_of_kin_address TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS employment_info (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(50) UNIQUE NOT NULL REFERENCES registrations(registration_id) ON DELETE CASCADE,
        employment_id_no VARCHAR(50),
        service_no VARCHAR(50),
        file_no VARCHAR(50),
        rank_position VARCHAR(100),
        department VARCHAR(100),
        organization VARCHAR(100),
        employment_type VARCHAR(50),
        probation_period VARCHAR(50),
        work_location VARCHAR(100),
        date_of_first_appointment DATE,
        gl VARCHAR(10),
        step VARCHAR(10),
        salary_structure VARCHAR(50),
        cadre VARCHAR(50),
        name_of_bank VARCHAR(100),
        account_number VARCHAR(20),
        pfa_name VARCHAR(100),
        rsapin VARCHAR(50),
        educational_background TEXT,
        certifications TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS document_uploads (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(50) UNIQUE NOT NULL REFERENCES registrations(registration_id) ON DELETE CASCADE,
        appointment_letter_path TEXT,
        educational_certificates_path TEXT,
        promotion_letter_path TEXT,
        other_documents_path TEXT,
        profile_image_path TEXT,
        signature_path TEXT,
        upload_date TIMESTAMP NOT NULL DEFAULT NOW(),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS registration_history (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(50) NOT NULL REFERENCES registrations(registration_id) ON DELETE CASCADE,
        action VARCHAR(50) NOT NULL,
        details TEXT,
        performed_by VARCHAR(100),
        performed_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS registration_comments (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(50) NOT NULL REFERENCES registrations(registration_id) ON DELETE CASCADE,
        comment TEXT NOT NULL,
        created_by VARCHAR(100),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS email_notifications (
        id SERIAL PRIMARY KEY,
        email VARCHAR(100) NOT NULL,
        subject VARCHAR(200) NOT NULL,
        body TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        sent_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `
  }
}

export async function POST(request: Request) {
  console.log("Import API called")

  try {
    // Ensure tables exist
    await ensureTablesExist()

    const formData = await request.formData()
    const file = formData.get("file") as File
    const validateOnly = formData.get("validate") === "true"

    console.log("File received:", file?.name, "Size:", file?.size, "Validate only:", validateOnly)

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

    // If validation failed or this is just a validation request, return the validation results
    if (!validationResult.success || validateOnly) {
      return NextResponse.json({
        success: validationResult.success,
        errors: validationResult.errors,
        warnings: validationResult.warnings,
        totalRecords: validationResult.totalRecords,
        validRecords: validationResult.validRecordsCount,
        invalidRecords: validationResult.invalidRecordsCount,
        missingFieldsByRecord: validationResult.missingFieldsByRecord,
      })
    }

    // Process valid records and import them
    const addedEmployees = []
    const emailsSent = []

    // Begin a transaction
    await sql`BEGIN`

    try {
      for (const record of validationResult.validRecords) {
        // Generate a unique registration ID
        const registrationId = generateId("REG")

        // Create registration record
        await sql`
          INSERT INTO registrations (
            registration_id,
            status,
            current_step,
            source,
            created_at,
            updated_at
          )
          VALUES (
            ${registrationId},
            'pending_approval',
            'submitted',
            'import',
            NOW(),
            NOW()
          )
        `

        // Create verification data
        await sql`
          INSERT INTO verification_data (
            registration_id,
            bvn,
            bvn_verified,
            nin,
            nin_verified,
            verification_date
          )
          VALUES (
            ${registrationId},
            ${record.BVN || ""},
            ${!!record.BVN},
            ${record.NIN || ""},
            ${!!record.NIN},
            NOW()
          )
        `

        // Create personal info
        await sql`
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
            ${registrationId},
            ${record.Title || ""},
            ${record.Surname || ""},
            ${record.FirstName || ""},
            ${record.OtherNames || ""},
            ${record.PhoneNumber || ""},
            ${record.Email || ""},
            ${record.DateOfBirth ? record.DateOfBirth : null},
            ${record.Sex || ""},
            ${record.MaritalStatus || ""},
            ${record.StateOfOrigin || ""},
            ${record.LGA || ""},
            ${record.StateOfResidence || record.StateOfOrigin || ""},
            ${record.AddressStateOfResidence || ""},
            ${record.NextOfKinName || ""},
            ${record.NextOfKinRelationship || ""},
            ${record.NextOfKinPhoneNumber || ""},
            ${record.NextOfKinAddress || ""}
          )
        `

        // Create employment info
        await sql`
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
            ${registrationId},
            ${record.EmploymentIdNo || ""},
            ${record.ServiceNo || ""},
            ${record.FileNo || ""},
            ${record.RankPosition || ""},
            ${record.Department || ""},
            ${record.Organization || ""},
            ${record.EmploymentType || "Permanent"},
            ${record.ProbationPeriod || "None"},
            ${record.WorkLocation || ""},
            ${record.DateOfFirstAppointment ? record.DateOfFirstAppointment : null},
            ${record.GL || ""},
            ${record.Step || ""},
            ${record.SalaryStructure || ""},
            ${record.Cadre || ""},
            ${record.NameOfBank || ""},
            ${record.AccountNumber || ""},
            ${record.PFAName || ""},
            ${record.RSAPIN || ""},
            ${record.EducationalBackground || ""},
            ${record.Certifications || ""}
          )
        `

        // Add to history
        await sql`
          INSERT INTO registration_history (
            registration_id,
            action,
            details,
            performed_by
          )
          VALUES (
            ${registrationId},
            'imported',
            'Employee imported from CSV',
            'Admin'
          )
        `

        // Queue email notification
        const emailNotification = await sql`
          INSERT INTO email_notifications (
            email,
            subject,
            body,
            status,
            created_at
          )
          VALUES (
            ${record.Email},
            'IPPIS: Document Upload Required',
            ${`Dear ${record.Title} ${record.FirstName} ${record.Surname},

Your employee record has been imported into the IPPIS system. To complete your registration, please upload the required documents by clicking the link below:

https://ippis.gov.ng/upload-documents/${registrationId}

Thank you,
IPPIS Admin Team`},
            'pending',
            NOW()
          )
          RETURNING id, email, subject
        `

        emailsSent.push(emailNotification[0])

        // Add to the list of added employees
        addedEmployees.push({
          id: registrationId,
          name: `${record.Title} ${record.FirstName} ${record.Surname}`,
          email: record.Email,
          department: record.Department,
          position: record.RankPosition,
          status: "pending_approval",
          source: "import",
          submissionDate: new Date().toISOString(),
        })
      }

      // Commit the transaction
      await sql`COMMIT`

      return NextResponse.json({
        success: true,
        message: `Successfully imported ${addedEmployees.length} employees`,
        totalRecords: validationResult.totalRecords,
        validRecords: addedEmployees.length,
        invalidRecords: validationResult.invalidRecordsCount,
        addedEmployees,
        emailsSent,
      })
    } catch (error) {
      // Rollback the transaction on error
      await sql`ROLLBACK`
      throw error
    }
  } catch (error) {
    console.error("Import employees error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to import employees",
        details: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
