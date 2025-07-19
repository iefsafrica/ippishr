
import { NextRequest, NextResponse } from "next/server"
import CryptoJS from "crypto-js"

const secretKey = process.env.ETRANZACT_SECRET_KEY as string
const apiUrl = process.env.ETRANZACT_API_URL as string

function encryptAES256(plainData: object): string {
  const dataString = JSON.stringify(plainData)
  const key = CryptoJS.enc.Utf8.parse(secretKey)
  const iv = CryptoJS.enc.Utf8.parse(secretKey.substring(0, 16)) // 16-byte IV
  const encrypted = CryptoJS.AES.encrypt(dataString, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  })
  return encrypted.toString()
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const plainPayload = {
      amount: body.amount,
      clientReference: body.clientReference,
      currency: "NGN",
      narration: "Employee salary payment",
      transactionReference: body.transactionReference,
      channel: 11,
      initiatorDetails: {
        initiatorAccountNumber: body.initiatorAccountNumber,
        initiatorInstitutionCode: body.initiatorInstitutionCode,
        initiatorAccountName: body.initiatorAccountName,
        initiatorBVN: body.initiatorBVN,
      },
      beneficiaryDetails: {
        beneficiaryAccountNumber: body.beneficiaryAccountNumber,
        beneficiaryIssuerCode: body.beneficiaryIssuerCode,
      },
    }

    const encryptedBody = {
      data: encryptAES256(plainPayload),
    }

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(encryptedBody),
    })

    const responseData = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: responseData.message || "Failed to process payment" },
        { status: response.status }
      )
    }

    return NextResponse.json({ success: true, data: responseData })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    )
  }
}
