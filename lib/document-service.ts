"use server"

import { pool } from "./db-connection"
import { type DocumentType, DocumentStatus } from "@/types/database"

/**
 * Service for handling document uploads and storage
 */

// Function to upload a document and return its URL
export async function uploadDocument(file: File, path: string): Promise<string> {
  // In a real application, this would upload to a storage service like AWS S3 or Vercel Blob
  // For demo purposes, we'll simulate a successful upload

  if (!file) {
    throw new Error("No file provided")
  }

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

  // Simulate upload delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // In a real application, we would upload the file to a storage service
  // and return the URL. For now, we'll return a mock URL.
  const mockUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/uploads/${path}/${file.name}`

  return mockUrl
}

/**
 * Saves document metadata to the database
 */
export async function saveDocumentMetadata(
  employeeId: string,
  documentType: DocumentType,
  filename: string,
  fileSize: number,
  mimeType: string,
  storageKey: string,
): Promise<number> {
  try {
    const result = await pool.query(
      `INSERT INTO employee_documents 
       (employee_id, document_type, filename, file_size, mime_type, storage_key, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING id`,
      [employeeId, documentType, filename, fileSize, mimeType, storageKey, DocumentStatus.PENDING],
    )

    return result.rows[0].id
  } catch (error) {
    console.error("Failed to save document metadata:", error)
    throw new Error("Failed to save document metadata")
  }
}

/**
 * Updates the status of a document
 */
export async function updateDocumentStatus(
  documentId: number,
  status: DocumentStatus,
  comments?: string,
): Promise<boolean> {
  try {
    await pool.query(
      `UPDATE employee_documents 
       SET status = $1, comments = $2, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $3`,
      [status, comments || null, documentId],
    )

    return true
  } catch (error) {
    console.error("Failed to update document status:", error)
    return false
  }
}

/**
 * Gets documents for an employee
 */
export async function getEmployeeDocuments(employeeId: string) {
  try {
    const result = await pool.query(
      `SELECT * FROM employee_documents 
       WHERE employee_id = $1 
       ORDER BY created_at DESC`,
      [employeeId],
    )

    return result.rows
  } catch (error) {
    console.error("Failed to get employee documents:", error)
    throw new Error("Failed to get employee documents")
  }
}

/**
 * Gets a specific document by ID
 */
export async function getDocumentById(documentId: number) {
  try {
    const result = await pool.query(
      `SELECT * FROM employee_documents 
       WHERE id = $1`,
      [documentId],
    )

    return result.rows[0] || null
  } catch (error) {
    console.error("Failed to get document:", error)
    throw new Error("Failed to get document")
  }
}

/**
 * Deletes a document
 */
export async function deleteDocument(documentId: number): Promise<boolean> {
  try {
    await pool.query(
      `DELETE FROM employee_documents 
       WHERE id = $1`,
      [documentId],
    )

    return true
  } catch (error) {
    console.error("Failed to delete document:", error)
    return false
  }
}
