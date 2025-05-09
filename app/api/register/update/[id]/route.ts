import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { uploadDocument } from "@/lib/document-service"
import { verifyToken } from "@/lib/token-utils"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const sql = neon(process.env.DATABASE_URL!)
  const registrationId = params.id
  const token = request.nextUrl.searchParams.get("token")

  try {
    // Verify token if provided
    if (token) {
      try {
        const decoded = verifyToken(token)
        if (decoded.registrationId !== registrationId) {
          return NextResponse.json({ success: false, message: "Invalid token" }, { status: 401 })
        }
      } catch (error) {
        return NextResponse.json({ success: false, message: "Invalid or expired token" }, { status: 401 })
      }
    }

    // Get registration data
    const [registrationResult, personalResult, employmentResult, pendingResult] = await Promise.all([
      sql`
        SELECT * FROM registrations WHERE registration_id = ${registrationId}
      `,
      sql`
        SELECT * FROM personal_info WHERE registration_id = ${registrationId}
      `,
      sql`
        SELECT * FROM employment_info WHERE registration_id = ${registrationId}
      `,
      sql`
        SELECT * FROM pending_employees WHERE registration_id = ${registrationId}
      `,
    ])

    if (registrationResult.length === 0) {
      return NextResponse.json({ success: false, message: "Registration not found" }, { status: 404 })
    }

    // Get documents
    const documentsResult = await sql`
      SELECT * FROM documents WHERE registration_id = ${registrationId}
    `

    // Get comments
    const commentsResult = await sql`
      SELECT * FROM registration_comments 
      WHERE registration_id = ${registrationId}
      ORDER BY created_at DESC
    `

    // Prepare response data
    const responseData = {
      registration: registrationResult[0],
      personalInfo: personalResult.length > 0 ? personalResult[0] : null,
      employmentInfo: employmentResult.length > 0 ? employmentResult[0] : null,
      pendingEmployee: pendingResult.length > 0 ? pendingResult[0] : null,
      documents: documentsResult,
      comments: commentsResult,
      missingFields: pendingResult.length > 0 ? pendingResult[0].missing_fields : [],
    }

    return NextResponse.json({ success: true, data: responseData })
  } catch (error) {
    console.error("Error fetching registration data:", error)
    return NextResponse.json({ success: false, message: "Failed to fetch registration data" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const sql = neon(process.env.DATABASE_URL!)
  const registrationId = params.id

  try {
    const formData = await request.formData()
    const token = formData.get("token") as string

    // Verify token if provided
    if (token) {
      try {
        const decoded = verifyToken(token)
        if (decoded.registrationId !== registrationId) {
          return NextResponse.json({ success: false, message: "Invalid token" }, { status: 401 })
        }
      } catch (error) {
        return NextResponse.json({ success: false, message: "Invalid or expired token" }, { status: 401 })
      }
    }

    // Check if registration exists
    const registrationResult = await sql`
      SELECT * FROM registrations WHERE registration_id = ${registrationId}
    `

    if (registrationResult.length === 0) {
      return NextResponse.json({ success: false, message: "Registration not found" }, { status: 404 })
    }

    // Extract form data
    const updateData = {
      // Personal information
      title: formData.get("title") as string,
      surname: formData.get("surname") as string,
      firstName: formData.get("firstName") as string,
      otherNames: formData.get("otherNames") as string,
      phoneNumber: formData.get("phoneNumber") as string,
      email: formData.get("email") as string,
      dateOfBirth: formData.get("dateOfBirth") as string,
      sex: formData.get("sex") as string,
      maritalStatus: formData.get("maritalStatus") as string,
      stateOfOrigin: formData.get("stateOfOrigin") as string,
      lga: formData.get("lga") as string,
      stateOfResidence: formData.get("stateOfResidence") as string,
      addressStateOfResidence: formData.get("addressStateOfResidence") as string,
      nextOfKinName: formData.get("nextOfKinName") as string,
      nextOfKinRelationship: formData.get("nextOfKinRelationship") as string,
      nextOfKinPhoneNumber: formData.get("nextOfKinPhoneNumber") as string,
      nextOfKinAddress: formData.get("nextOfKinAddress") as string,

      // Employment information
      employmentIdNo: formData.get("employmentIdNo") as string,
      serviceNo: formData.get("serviceNo") as string,
      fileNo: formData.get("fileNo") as string,
      rankPosition: formData.get("rankPosition") as string,
      department: formData.get("department") as string,
      organization: formData.get("organization") as string,
      employmentType: formData.get("employmentType") as string,
      probationPeriod: formData.get("probationPeriod") as string,
      workLocation: formData.get("workLocation") as string,
      dateOfFirstAppointment: formData.get("dateOfFirstAppointment") as string,
      gl: formData.get("gl") as string,
      step: formData.get("step") as string,
      salaryStructure: formData.get("salaryStructure") as string,
      cadre: formData.get("cadre") as string,
      nameOfBank: formData.get("nameOfBank") as string,
      accountNumber: formData.get("accountNumber") as string,
      pfaName: formData.get("pfaName") as string,
      rsapin: formData.get("rsapin") as string,
      educationalBackground: formData.get("educationalBackground") as string,
      certifications: formData.get("certifications") as string,
    }

    // Process document uploads
    const documentFiles = {
      appointmentLetter: formData.get("appointmentLetter") as File,
      educationalCertificates: formData.get("educationalCertificates") as File,
      promotionLetter: formData.get("promotionLetter") as File,
      otherDocuments: formData.get("otherDocuments") as File,
      profileImage: formData.get("profileImage") as File,
      signature: formData.get("signature") as File,
    }

    // Upload documents and get their URLs
    const documentUrls = {}
    for (const [key, file] of Object.entries(documentFiles)) {
      if (file && file.size > 0) {
        const url = await uploadDocument(file, `${registrationId}/${key}`)
        documentUrls[key] = url
      }
    }

    // Update personal_info if it exists
    const personalInfoResult = await sql`
      SELECT * FROM personal_info WHERE registration_id = ${registrationId}
    `

    if (personalInfoResult.length > 0) {
      await sql`
        UPDATE personal_info
        SET
          title = COALESCE(${updateData.title}, title),
          surname = COALESCE(${updateData.surname}, surname),
          first_name = COALESCE(${updateData.firstName}, first_name),
          other_names = COALESCE(${updateData.otherNames}, other_names),
          phone_number = COALESCE(${updateData.phoneNumber}, phone_number),
          date_of_birth = COALESCE(${updateData.dateOfBirth}, date_of_birth),
          sex = COALESCE(${updateData.sex}, sex),
          marital_status = COALESCE(${updateData.maritalStatus}, marital_status),
          state_of_origin = COALESCE(${updateData.stateOfOrigin}, state_of_origin),
          lga = COALESCE(${updateData.lga}, lga),
          state_of_residence = COALESCE(${updateData.stateOfResidence}, state_of_residence),
          address = COALESCE(${updateData.addressStateOfResidence}, address),
          next_of_kin_name = COALESCE(${updateData.nextOfKinName}, next_of_kin_name),
          next_of_kin_relationship = COALESCE(${updateData.nextOfKinRelationship}, next_of_kin_relationship),
          next_of_kin_phone = COALESCE(${updateData.nextOfKinPhoneNumber}, next_of_kin_phone),
          next_of_kin_address = COALESCE(${updateData.nextOfKinAddress}, next_of_kin_address),
          updated_at = NOW()
        WHERE registration_id = ${registrationId}
      `
    } else {
      // Insert personal info if it doesn't exist
      await sql`
        INSERT INTO personal_info (
          registration_id,
          title,
          surname,
          first_name,
          other_names,
          email,
          phone_number,
          date_of_birth,
          sex,
          marital_status,
          state_of_origin,
          lga,
          state_of_residence,
          address,
          next_of_kin_name,
          next_of_kin_relationship,
          next_of_kin_phone,
          next_of_kin_address,
          created_at
        ) VALUES (
          ${registrationId},
          ${updateData.title},
          ${updateData.surname},
          ${updateData.firstName},
          ${updateData.otherNames},
          ${updateData.email},
          ${updateData.phoneNumber},
          ${updateData.dateOfBirth},
          ${updateData.sex},
          ${updateData.maritalStatus},
          ${updateData.stateOfOrigin},
          ${updateData.lga},
          ${updateData.stateOfResidence},
          ${updateData.addressStateOfResidence},
          ${updateData.nextOfKinName},
          ${updateData.nextOfKinRelationship},
          ${updateData.nextOfKinPhoneNumber},
          ${updateData.nextOfKinAddress},
          NOW()
        )
      `
    }

    // Update employment_info if it exists
    const employmentInfoResult = await sql`
      SELECT * FROM employment_info WHERE registration_id = ${registrationId}
    `

    if (employmentInfoResult.length > 0) {
      await sql`
        UPDATE employment_info
        SET
          employment_id_no = COALESCE(${updateData.employmentIdNo}, employment_id_no),
          service_no = COALESCE(${updateData.serviceNo}, service_no),
          file_no = COALESCE(${updateData.fileNo}, file_no),
          rank_position = COALESCE(${updateData.rankPosition}, rank_position),
          department = COALESCE(${updateData.department}, department),
          organization = COALESCE(${updateData.organization}, organization),
          employment_type = COALESCE(${updateData.employmentType}, employment_type),
          probation_period = COALESCE(${updateData.probationPeriod}, probation_period),
          work_location = COALESCE(${updateData.workLocation}, work_location),
          date_of_first_appointment = COALESCE(${updateData.dateOfFirstAppointment}, date_of_first_appointment),
          gl = COALESCE(${updateData.gl}, gl),
          step = COALESCE(${updateData.step}, step),
          salary_structure = COALESCE(${updateData.salaryStructure}, salary_structure),
          cadre = COALESCE(${updateData.cadre}, cadre),
          bank_name = COALESCE(${updateData.nameOfBank}, bank_name),
          account_number = COALESCE(${updateData.accountNumber}, account_number),
          pfa_name = COALESCE(${updateData.pfaName}, pfa_name),
          rsapin = COALESCE(${updateData.rsapin}, rsapin),
          educational_background = COALESCE(${updateData.educationalBackground}, educational_background),
          certifications = COALESCE(${updateData.certifications}, certifications),
          updated_at = NOW()
        WHERE registration_id = ${registrationId}
      `
    } else {
      // Insert employment info if it doesn't exist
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
          bank_name,
          account_number,
          pfa_name,
          rsapin,
          educational_background,
          certifications,
          created_at
        ) VALUES (
          ${registrationId},
          ${updateData.employmentIdNo},
          ${updateData.serviceNo},
          ${updateData.fileNo},
          ${updateData.rankPosition},
          ${updateData.department},
          ${updateData.organization},
          ${updateData.employmentType},
          ${updateData.probationPeriod},
          ${updateData.workLocation},
          ${updateData.dateOfFirstAppointment},
          ${updateData.gl},
          ${updateData.step},
          ${updateData.salaryStructure},
          ${updateData.cadre},
          ${updateData.nameOfBank},
          ${updateData.accountNumber},
          ${updateData.pfaName},
          ${updateData.rsapin},
          ${updateData.educationalBackground},
          ${updateData.certifications},
          NOW()
        )
      `
    }

    // Update pending_employees
    await sql`
      UPDATE pending_employees
      SET
        surname = COALESCE(${updateData.surname}, surname),
        firstname = COALESCE(${updateData.firstName}, firstname),
        department = COALESCE(${updateData.department}, department),
        position = COALESCE(${updateData.rankPosition}, position),
        status = 'pending_approval',
        missing_fields = NULL,
        updated_at = NOW()
      WHERE registration_id = ${registrationId}
    `

    // Update registration status
    await sql`
      UPDATE registrations
      SET
        status = 'pending_approval',
        updated_at = NOW()
      WHERE registration_id = ${registrationId}
    `

    // Insert document references
    for (const [key, url] of Object.entries(documentUrls)) {
      // Check if document already exists
      const existingDoc = await sql`
        SELECT * FROM documents 
        WHERE registration_id = ${registrationId} AND name = ${key}
      `

      if (existingDoc.length > 0) {
        // Update existing document
        await sql`
          UPDATE documents
          SET
            file_url = ${url},
            status = 'pending',
            updated_at = NOW()
          WHERE document_id = ${existingDoc[0].document_id}
        `
      } else {
        // Insert new document
        await sql`
          INSERT INTO documents (
            document_id,
            name,
            type,
            registration_id,
            file_url,
            status,
            created_at
          ) VALUES (
            ${`DOC-${registrationId}-${key}`},
            ${key},
            ${key},
            ${registrationId},
            ${url},
            'pending',
            NOW()
          )
        `
      }
    }

    // Add history entry
    await sql`
      INSERT INTO registration_history (
        registration_id,
        action,
        details,
        performed_by
      ) VALUES (
        ${registrationId},
        'updated',
        'Registration information updated by employee',
        'Employee'
      )
    `

    return NextResponse.json({
      success: true,
      message: "Registration updated successfully",
      registrationId: registrationId,
    })
  } catch (error) {
    console.error("Update registration error:", error)
    return NextResponse.json({ success: false, message: "Update failed", error: error.message }, { status: 500 })
  }
}
