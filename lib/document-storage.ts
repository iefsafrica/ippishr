"use server"

import { put } from "@vercel/blob"
import crypto from "crypto"
import type { DocumentType } from "@/types/database"

// Generate a unique filename
function generateUniqueFilename(originalFilename: string): string {
  const timestamp = Date.now()
  const randomString = crypto.randomBytes(8).toString("hex")
  const extension = originalFilename.split(".").pop()
  return `${timestamp}-${randomString}.${extension}`
}

// Upload a file to Vercel Blob
export async function uploadFile(file: File, registrationId: string, fileType: string): Promise<string> {
  try {
    const uniqueFilename = generateUniqueFilename(file.name)
    const key = `${registrationId}/${fileType}/${uniqueFilename}`

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      throw new Error(`File size exceeds the maximum allowed size of 5MB`)
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"]
    if (!allowedTypes.includes(file.type)) {
      throw new Error("Invalid file type. Only JPG, PNG, and PDF files are allowed.")
    }

    const { url } = await put(key, file, {
      access: "public",
    })

    return url
  } catch (error) {
    console.error("Error uploading file to Vercel Blob:", error)
    throw error
  }
}

/**
 * Uploads a document to blob storage
 */
export async function uploadDocument(
  file: File,
  employeeId: string,
  documentType: DocumentType,
): Promise<{
  success: boolean
  url?: string
  key?: string
  error?: string
}> {
  try {
    if (!file) {
      return {
        success: false,
        error: "No file provided",
      }
    }

    // Generate a unique filename
    const timestamp = new Date().getTime()
    const fileExtension = file.name.split(".").pop()
    const filename = `${employeeId}/${documentType}/${timestamp}.${fileExtension}`

    // Upload to Vercel Blob
    const blob = await put(filename, file, {
      access: "private",
    })

    return {
      success: true,
      url: blob.url,
      key: blob.url,
    }
  } catch (error) {
    console.error("Document upload error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}

// Get a public URL for a file
export async function getFileUrl(key: string): Promise<string> {
  // Vercel Blob URLs are directly accessible, so we just return the key
  return key
}
