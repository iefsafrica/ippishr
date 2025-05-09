import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { uploadDocument } from "@/lib/document-service"

export async function POST(request: NextRequest) {
  const sql = neon(process.env.DATABASE_URL!)

  try {
    const formData = await request.formData()

    // Extract basic form data
    const registrationData = {
      // Verification data
      bvn: formData.get("bvn") as string,
      bvnVerified: formData.get("bvnVerified") === "true",
      nin: formData.get("nin") as string,
      ninVerified: formData.get("ninVerified") === "true",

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

      // Declaration
      declaration: formData.get("declaration") === "true",
    }

    // Generate a unique registration ID
    const registrationId = "IPPIS" + Math.floor(Math.random() * 900000 + 100000)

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

    // Insert into pending_employees table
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
        metadata,
        created_at
      ) VALUES (
        ${registrationId},
        ${registrationData.surname},
        ${registrationData.firstName},
        ${registrationData.email},
        ${registrationData.department},
        ${registrationData.rankPosition},
        'pending_approval',
        'form',
        ${JSON.stringify({
          ...registrationData,
          documents: documentUrls,
        })},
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

    // Insert personal info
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
        ${registrationData.title},
        ${registrationData.surname},
        ${registrationData.firstName},
        ${registrationData.otherNames},
        ${registrationData.email},
        ${registrationData.phoneNumber},
        ${registrationData.dateOfBirth},
        ${registrationData.sex},
        ${registrationData.maritalStatus},
        ${registrationData.stateOfOrigin},
        ${registrationData.lga},
        ${registrationData.stateOfResidence},
        ${registrationData.addressStateOfResidence},
        ${registrationData.nextOfKinName},
        ${registrationData.nextOfKinRelationship},
        ${registrationData.nextOfKinPhoneNumber},
        ${registrationData.nextOfKinAddress},
        NOW()
      )
    `

    // Insert employment info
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
        ${registrationData.employmentIdNo},
        ${registrationData.serviceNo},
        ${registrationData.fileNo},
        ${registrationData.rankPosition},
        ${registrationData.department},
        ${registrationData.organization},
        ${registrationData.employmentType},
        ${registrationData.probationPeriod},
        ${registrationData.workLocation},
        ${registrationData.dateOfFirstAppointment},
        ${registrationData.gl},
        ${registrationData.step},
        ${registrationData.salaryStructure},
        ${registrationData.cadre},
        ${registrationData.nameOfBank},
        ${registrationData.accountNumber},
        ${registrationData.pfaName},
        ${registrationData.rsapin},
        ${registrationData.educationalBackground},
        ${registrationData.certifications},
        NOW()
      )
    `

    // Insert document references
    for (const [key, url] of Object.entries(documentUrls)) {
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

    return NextResponse.json({
      success: true,
      message: "Registration successful",
      registrationId: registrationId,
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ success: false, message: "Registration failed", error: error.message }, { status: 500 })
  }
}
