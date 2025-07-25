// import { NextResponse } from "next/server"
// import { neon } from "@neondatabase/serverless"
// import { generateRegistrationId } from "@/lib/db"

// // Create a SQL client using neon
// const sqlClient = neon(process.env.DATABASE_URL!)

// export async function POST() {
//   try {
//     // Generate a unique registration ID
//     const registrationId = await generateRegistrationId()

//     // Create a new registration record
//     const result = await sqlClient`
//       INSERT INTO registrations (registration_id, status, current_step)
//       VALUES (${registrationId}, 'draft', 'verification')
//       RETURNING *
//     `

//     if (!result || result.length === 0) {
//       console.error("Failed to create registration record")
//       return NextResponse.json({ error: "Failed to initialize registration" }, { status: 500 })
//     }

//     // Add to history
//     await sqlClient`
//       INSERT INTO registration_history (registration_id, action, details) 
//       VALUES (${registrationId}, 'created', 'Registration initiated')
//     `

//     return NextResponse.json({
//       success: true,
//       registrationId,
//       message: "Registration initialized successfully",
//     })
//   } catch (error) {
//     console.error("Error initializing registration:", error)
//     return NextResponse.json({ error: "Failed to initialize registration" }, { status: 500 })
//   }
// }
import { NextResponse } from "next/server"
import {
  createRegistration,
  saveVerificationData,
  savePersonalInfo,
  saveEmploymentInfo,
  saveDocumentUploads,
  submitRegistration,
  getRegistration,
} from "@/lib/db"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, data } = body

    if (!action) {
      return NextResponse.json({ error: "Missing action in request body" }, { status: 400 })
    }

    let result

    switch (action) {
      case "createRegistration":
        result = await createRegistration()
        return NextResponse.json({
          success: true,
          registrationId: result.registrationId, // match DB field casing
          message: "Registration initialized successfully",
        })

      case "saveVerification":
        if (!data) {
          return NextResponse.json({ error: "Missing verification data" }, { status: 400 })
        }
        result = await saveVerificationData(data)
        break

      case "savePersonalInfo":
        if (!data) {
          return NextResponse.json({ error: "Missing personal info data" }, { status: 400 })
        }
        result = await savePersonalInfo(data)
        break

      case "saveEmploymentInfo":
        if (!data) {
          return NextResponse.json({ error: "Missing employment info data" }, { status: 400 })
        }
        result = await saveEmploymentInfo(data)
        break

        

      case "saveDocuments":
        if (!data) {
          return NextResponse.json({ error: "Missing document upload data" }, { status: 400 })
        }
        result = await saveDocumentUploads(data)
        break

      case "submit":
        if (!data || !data.registrationId || typeof data.declaration !== "boolean") {
          return NextResponse.json({ error: "Missing submission data" }, { status: 400 })
        }
        result = await submitRegistration(data.registrationId, data.declaration)
        break

      case "getRegistration":
        if (!data || !data.registrationId) {
          return NextResponse.json({ error: "Missing registrationId" }, { status: 400 })
        }
        result = await getRegistration(data.registrationId)
        break

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    return NextResponse.json({ success: true, data: result })
  } catch (error: any) {
    console.error("API error:", error?.message || error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
