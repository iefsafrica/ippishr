import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const {
      registrationId,
      title,
      surname,
      firstName,
      otherNames,
      phoneNumber,
      email,
      dateOfBirth,
      sex,
      maritalStatus,
      stateOfOrigin,
      lga,
      stateOfResidence,
      addressStateOfResidence,
      nextOfKinName,
      nextOfKinRelationship,
      nextOfKinPhoneNumber,
      nextOfKinAddress,
    } = data

    // Validate required fields
    if (
      !registrationId ||
      !title ||
      !surname ||
      !firstName ||
      !phoneNumber ||
      !email ||
      !dateOfBirth ||
      !sex ||
      !maritalStatus ||
      !stateOfOrigin ||
      !lga ||
      !stateOfResidence ||
      !addressStateOfResidence ||
      !nextOfKinName ||
      !nextOfKinRelationship ||
      !nextOfKinPhoneNumber ||
      !nextOfKinAddress
    ) {
      return NextResponse.json(
        {
          error: "Missing required fields",
        },
        { status: 400 },
      )
    }

    // Save personal information
    await db.execute(`
      INSERT INTO personal_info (
        registration_id, title, surname, first_name, other_names, phone_number, 
        email, date_of_birth, sex, marital_status, state_of_origin, lga, 
        state_of_residence, address_state_of_residence, next_of_kin_name, 
        next_of_kin_relationship, next_of_kin_phone_number, next_of_kin_address
      )
      VALUES (
        '${registrationId}', '${title}', '${surname}', '${firstName}', 
        ${otherNames ? `'${otherNames}'` : "NULL"}, '${phoneNumber}',
        '${email}', '${dateOfBirth}', '${sex}', '${maritalStatus}', 
        '${stateOfOrigin}', '${lga}', '${stateOfResidence}', 
        '${addressStateOfResidence}', '${nextOfKinName}',
        '${nextOfKinRelationship}', '${nextOfKinPhoneNumber}', '${nextOfKinAddress}'
      )
      ON CONFLICT (registration_id) 
      DO UPDATE SET 
        title = '${title}',
        surname = '${surname}',
        first_name = '${firstName}',
        other_names = ${otherNames ? `'${otherNames}'` : "NULL"},
        phone_number = '${phoneNumber}',
        email = '${email}',
        date_of_birth = '${dateOfBirth}',
        sex = '${sex}',
        marital_status = '${maritalStatus}',
        state_of_origin = '${stateOfOrigin}',
        lga = '${lga}',
        state_of_residence = '${stateOfResidence}',
        address_state_of_residence = '${addressStateOfResidence}',
        next_of_kin_name = '${nextOfKinName}',
        next_of_kin_relationship = '${nextOfKinRelationship}',
        next_of_kin_phone_number = '${nextOfKinPhoneNumber}',
        next_of_kin_address = '${nextOfKinAddress}'
    `)

    // Update the registration step
    await db.execute(`
      UPDATE registrations 
      SET current_step = 'employment_info', updated_at = CURRENT_TIMESTAMP 
      WHERE registration_id = '${registrationId}'
    `)

    return NextResponse.json({
      success: true,
    })
  } catch (error) {
    console.error("Personal info error:", error)
    return NextResponse.json(
      {
        error: "Failed to save personal information",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
