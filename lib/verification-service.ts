"use server"

import { pool } from "./db-connection"

/**
 * Verifies a BVN number against an external service
 */
export async function verifyBVN(bvn: string): Promise<{
  success: boolean
  message: string
  data?: any
}> {
  try {
    // In a real implementation, this would call an external API
    // For demo purposes, we'll simulate a verification
    console.log(`Verifying BVN: ${bvn}`)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // For demo, accept BVNs that are 11 digits
    if (!/^\d{11}$/.test(bvn)) {
      return {
        success: false,
        message: "Invalid BVN format. BVN must be 11 digits.",
      }
    }

    // For demo purposes, we'll verify any BVN that ends with an even number
    const lastDigit = Number.parseInt(bvn.charAt(bvn.length - 1))
    const isVerified = lastDigit % 2 === 0

    if (isVerified) {
      return {
        success: true,
        message: "BVN verification successful",
        data: {
          bvn,
          name: "John Doe", // In a real implementation, this would come from the API
          dob: "1990-01-01",
          phoneNumber: "08012345678",
        },
      }
    } else {
      return {
        success: false,
        message: "BVN verification failed. Please check your BVN and try again.",
      }
    }
  } catch (error) {
    console.error("BVN verification error:", error)
    return {
      success: false,
      message: "An error occurred during BVN verification",
    }
  }
}

/**
 * Verifies a NIN number against an external service
 */
export async function verifyNIN(nin: string): Promise<{
  success: boolean
  message: string
  data?: any
}> {
  try {
    // In a real implementation, this would call an external API
    // For demo purposes, we'll simulate a verification
    console.log(`Verifying NIN: ${nin}`)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // For demo, accept NIMs that are 11 digits
    if (!/^\d{11}$/.test(nin)) {
      return {
        success: false,
        message: "Invalid NIN format. NIN must be 11 digits.",
      }
    }

    // For demo purposes, we'll verify any NIN that starts with an odd number
    const firstDigit = Number.parseInt(nin.charAt(0))
    const isVerified = firstDigit % 2 !== 0

    if (isVerified) {
      return {
        success: true,
        message: "NIN verification successful",
        data: {
          nin,
          name: "Jane Doe", // In a real implementation, this would come from the API
          dob: "1992-05-15",
          phoneNumber: "08087654321",
        },
      }
    } else {
      return {
        success: false,
        message: "NIN verification failed. Please check your NIN and try again.",
      }
    }
  } catch (error) {
    console.error("NIN verification error:", error)
    return {
      success: false,
      message: "An error occurred during NIN verification",
    }
  }
}

/**
 * Logs a verification attempt
 */
export async function logVerificationAttempt(
  type: "BVN" | "NIN",
  identifier: string,
  success: boolean,
  ipAddress: string,
): Promise<void> {
  try {
    await pool.query(
      `INSERT INTO verification_logs (type, identifier, success, ip_address) 
       VALUES ($1, $2, $3, $4)`,
      [type, identifier, success, ipAddress],
    )
  } catch (error) {
    console.error("Failed to log verification attempt:", error)
    // Don't throw here, as this is a non-critical operation
  }
}
