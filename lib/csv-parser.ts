"use server"

import { parse } from "csv-parse/sync"

export interface CSVValidationOptions {
  requiredFields: string[]
  dateFields?: string[]
  emailFields?: string[]
  numericFields?: string[]
}

export interface CSVValidationResult {
  success: boolean
  records: Record<string, string>[]
  validRecords: Record<string, string>[]
  invalidRecords: Record<string, string>[]
  errors: string[]
  warnings: string[]
  missingFieldsByRecord: Record<string, string[]>[]
  totalRecords: number
  validRecordsCount: number
  invalidRecordsCount: number
}

export async function validateCSV(csvContent: string, options: CSVValidationOptions): Promise<CSVValidationResult> {
  try {
    // Parse CSV content
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Record<string, string>[]

    const result: CSVValidationResult = {
      success: true,
      records,
      validRecords: [],
      invalidRecords: [],
      errors: [],
      warnings: [],
      missingFieldsByRecord: [],
      totalRecords: records.length,
      validRecordsCount: 0,
      invalidRecordsCount: 0,
    }

    // No records found
    if (records.length === 0) {
      result.success = false
      result.errors.push("No records found in the CSV file")
      return result
    }

    // Check if all required fields are present in the header
    const headers = Object.keys(records[0])
    const missingHeaders = options.requiredFields.filter((field) => {
      // Check for case-insensitive match
      return !headers.some((header) => header.toLowerCase() === field.toLowerCase())
    })

    if (missingHeaders.length > 0) {
      result.warnings.push(`Missing columns in CSV header: ${missingHeaders.join(", ")}`)
      // We'll continue processing even with missing headers
    }

    // Validate each record
    records.forEach((record, index) => {
      const missingFields: string[] = []
      const recordErrors: string[] = []
      const recordWarnings: string[] = []

      // Check required fields
      options.requiredFields.forEach((field) => {
        // Try to find the field with case-insensitive matching
        const fieldValue = getFieldValue(record, field)
        if (!fieldValue) {
          missingFields.push(field)
        }
      })

      // Validate date fields
      if (options.dateFields) {
        options.dateFields.forEach((field) => {
          const fieldValue = getFieldValue(record, field)
          if (fieldValue && !isValidDate(fieldValue)) {
            recordWarnings.push(`Invalid date format for ${field}: ${fieldValue}. Expected format: YYYY-MM-DD`)
          }
        })
      }

      // Validate email fields
      if (options.emailFields) {
        options.emailFields.forEach((field) => {
          const fieldValue = getFieldValue(record, field)
          if (fieldValue && !isValidEmail(fieldValue)) {
            recordErrors.push(`Invalid email format for ${field}: ${fieldValue}`)
          }
        })
      }

      // Validate numeric fields
      if (options.numericFields) {
        options.numericFields.forEach((field) => {
          const fieldValue = getFieldValue(record, field)
          if (fieldValue && !isValidNumber(fieldValue)) {
            recordWarnings.push(`Invalid numeric value for ${field}: ${fieldValue}`)
          }
        })
      }

      // Add record to valid or invalid list
      // For our purposes, a record is valid if it has all required fields OR if it has at least an email
      const hasEmail =
        options.emailFields?.some((field) => getFieldValue(record, field)) ||
        getFieldValue(record, "email") !== undefined

      if (recordErrors.length > 0 || !hasEmail) {
        result.invalidRecords.push(record)
        result.invalidRecordsCount++

        // Add record-specific errors to warnings
        if (recordErrors.length > 0) {
          result.warnings.push(`Row ${index + 2}: ${recordErrors.join("; ")}`)
        }
      } else {
        result.validRecords.push(record)
        result.validRecordsCount++

        // Track missing fields for this record
        if (missingFields.length > 0 || recordWarnings.length > 0) {
          result.missingFieldsByRecord.push({
            rowIndex: (index + 2).toString(),
            fields: missingFields,
            warnings: recordWarnings,
          })
        }
      }
    })

    // Add summary warnings
    if (result.invalidRecordsCount > 0) {
      result.warnings.unshift(
        `${result.invalidRecordsCount} out of ${result.totalRecords} records have validation issues and will be skipped`,
      )
    }

    if (result.missingFieldsByRecord.length > 0) {
      result.warnings.unshift(
        `${result.missingFieldsByRecord.length} out of ${result.validRecordsCount} valid records have missing fields`,
      )
    }

    // Set overall success - we consider it successful if we have at least one valid record
    result.success = result.validRecordsCount > 0

    return result
  } catch (error) {
    return {
      success: false,
      records: [],
      validRecords: [],
      invalidRecords: [],
      errors: [error instanceof Error ? error.message : "Failed to parse CSV file"],
      warnings: [],
      missingFieldsByRecord: [],
      totalRecords: 0,
      validRecordsCount: 0,
      invalidRecordsCount: 0,
    }
  }
}

/**
 * Parses a CSV file
 */
export async function parseCSV(csvContent: string, headers = true): Promise<any[]> {
  try {
    const records = parse(csvContent, {
      columns: headers,
      skip_empty_lines: true,
      trim: true,
    })

    return records
  } catch (error) {
    console.error("CSV parsing error:", error)
    throw new Error("Failed to parse CSV file")
  }
}

/**
 * Validates CSV data against a schema
 */
export async function validateCSVData(
  data: any[],
  requiredFields: string[],
  validators: Record<string, (value: any) => boolean> = {},
): Promise<{
  valid: boolean
  errors: Record<number, string[]>
  missingFields: string[]
}> {
  const errors: Record<number, string[]> = {}
  let valid = true

  // Check if all required fields are present in the data
  if (data.length === 0) {
    return {
      valid: false,
      errors: { 0: ["CSV file is empty"] },
      missingFields: requiredFields,
    }
  }

  // Get the fields present in the data
  const presentFields = Object.keys(data[0])

  // Find missing fields
  const missingFields = requiredFields.filter(
    (field) => !presentFields.some((presentField) => presentField.toLowerCase() === field.toLowerCase()),
  )

  // Validate each row
  data.forEach((row, index) => {
    const rowErrors: string[] = []

    // Check required fields
    requiredFields.forEach((field) => {
      // Find the actual field name in the data (case-insensitive)
      const actualField = presentFields.find((presentField) => presentField.toLowerCase() === field.toLowerCase())

      if (actualField && (!row[actualField] || row[actualField].trim() === "")) {
        rowErrors.push(`Missing value for required field: ${field}`)
      }
    })

    // Apply custom validators
    Object.entries(validators).forEach(([field, validator]) => {
      // Find the actual field name in the data (case-insensitive)
      const actualField = presentFields.find((presentField) => presentField.toLowerCase() === field.toLowerCase())

      if (actualField && row[actualField] && !validator(row[actualField])) {
        rowErrors.push(`Invalid value for field: ${field}`)
      }
    })

    if (rowErrors.length > 0) {
      errors[index] = rowErrors
      valid = false
    }
  })

  return {
    valid: valid && missingFields.length === 0,
    errors,
    missingFields,
  }
}

/**
 * Maps CSV data to a specific schema
 */
export async function mapCSVToSchema<T>(data: any[], mapping: Record<string, keyof T>): Promise<T[]> {
  return data.map((row) => {
    const result = {} as T

    Object.entries(mapping).forEach(([csvField, schemaField]) => {
      // Find the actual field name in the data (case-insensitive)
      const actualField = Object.keys(row).find((field) => field.toLowerCase() === csvField.toLowerCase())

      if (actualField) {
        ;(result[schemaField] as any) = row[actualField]
      }
    })

    return result
  })
}

// Helper function to get field value with case-insensitive matching
function getFieldValue(record: Record<string, string>, fieldName: string): string | undefined {
  // Try exact match first
  if (record[fieldName] !== undefined) {
    return record[fieldName]
  }

  // Try case-insensitive match
  const key = Object.keys(record).find((k) => k.toLowerCase() === fieldName.toLowerCase())
  return key ? record[key] : undefined
}

// Helper functions for validation
function isValidDate(dateString: string): boolean {
  // Check if the date is in YYYY-MM-DD format
  const regex = /^\d{4}-\d{2}-\d{2}$/
  if (!regex.test(dateString)) return false

  // Check if it's a valid date
  const date = new Date(dateString)
  return !isNaN(date.getTime())
}

function isValidEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

function isValidNumber(value: string): boolean {
  return !isNaN(Number(value))
}
