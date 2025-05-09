"use server"

import { pool } from "./db-connection"
import { RegistrationStatus } from "@/types/database"
/**
 * Service for handling registration data
 */

import { sqlClient } from "./db"

// In-memory storage for demo purposes
// In a real application, this would be a database
const registrations = []

// Save registration data with auto-generated employee ID
export async function saveRegistrationData(data) {
  try {
    // Generate employee ID if not provided
    if (!data.employeeId) {
      // The database will auto-generate this via trigger, but we can also do it here
      // for cases where we need the ID before inserting
      const employeeIdResult = await sqlClient`SELECT generate_employee_id() as employee_id`
      data.employeeId = employeeIdResult[0]?.employee_id
    }

    // Insert into pending_employees table
    const result = await sqlClient`
      INSERT INTO pending_employees (
        employee_id,
        registration_id,
        surname,
        firstname,
        email,
        department,
        position,
        status,
        source,
        metadata,
        created_at,
        updated_at,
        submission_date
      ) VALUES (
        ${data.employeeId},
        ${data.registrationId},
        ${data.surname},
        ${data.firstName},
        ${data.email},
        ${data.department},
        ${data.rankPosition},
        'pending_approval',
        'form',
        ${JSON.stringify(data)},
        NOW(),
        NOW(),
        NOW()
      )
      RETURNING *
    `

    // Log the activity
    await sqlClient`
      INSERT INTO activities (
        action,
        entity_type,
        entity_id,
        employee_id,
        description,
        performed_by,
        performed_at
      ) VALUES (
        'registration',
        'pending_employee',
        ${result[0].id},
        ${data.employeeId},
        ${"New employee registration submitted"},
        'system',
        NOW()
      )
    `

    return result[0]
  } catch (error) {
    console.error("Error saving registration data:", error)
    throw error
  }
}

// Function to get registration status
export async function getRegistrationStatus(registrationId: string): Promise<any> {
  // In a real application, this would query a database
  // For demo purposes, we'll search our in-memory storage

  const registration = registrations.find((reg) => reg.registrationId === registrationId)

  if (!registration) {
    return null
  }

  return {
    status: registration.status,
    submissionDate: registration.createdAt,
    lastUpdated: registration.updatedAt,
    currentStep: registration.currentStep,
    comments: registration.comments,
  }
}

// Function to update registration status
export async function updateRegistrationStatus_old(
  registrationId: string,
  status: string,
  comment?: string,
): Promise<boolean> {
  // In a real application, this would update a database record
  // For demo purposes, we'll update our in-memory storage

  const registrationIndex = registrations.findIndex((reg) => reg.registrationId === registrationId)

  if (registrationIndex === -1) {
    return false
  }

  // Update the registration
  registrations[registrationIndex] = {
    ...registrations[registrationIndex],
    status,
    updatedAt: new Date().toISOString(),
  }

  // Add comment if provided
  if (comment) {
    registrations[registrationIndex].comments.push({
      text: comment,
      timestamp: new Date().toISOString(),
    })
  }

  return true
}

// Function to get all registrations (for admin dashboard)
export async function getAllRegistrations(): Promise<any[]> {
  // In a real application, this would query a database
  // For demo purposes, we'll return our in-memory storage

  return registrations.map((reg) => ({
    id: reg.id,
    registrationId: reg.registrationId,
    name: `${reg.title} ${reg.firstName} ${reg.surname}`,
    email: reg.email,
    department: reg.department,
    status: reg.status,
    submissionDate: reg.createdAt,
  }))
}

/**
 * Creates a new registration record
 */
export async function createRegistration(email: string): Promise<{
  id: string
  token: string
}> {
  try {
    // Generate a unique token for this registration
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

    const result = await pool.query(
      `INSERT INTO registrations (email, token, status) 
       VALUES ($1, $2, $3) 
       RETURNING id`,
      [email, token, RegistrationStatus.STARTED],
    )

    return {
      id: result.rows[0].id,
      token,
    }
  } catch (error) {
    console.error("Failed to create registration:", error)
    throw new Error("Failed to create registration")
  }
}

/**
 * Updates the status of a registration
 */
export async function updateRegistrationStatus(registrationId: string, status: RegistrationStatus): Promise<boolean> {
  try {
    await pool.query(
      `UPDATE registrations 
       SET status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2`,
      [status, registrationId],
    )

    return true
  } catch (error) {
    console.error("Failed to update registration status:", error)
    return false
  }
}

/**
 * Gets a registration by ID
 */
export async function getRegistrationById(registrationId: string) {
  try {
    const result = await pool.query(
      `SELECT * FROM registrations 
       WHERE id = $1`,
      [registrationId],
    )

    return result.rows[0] || null
  } catch (error) {
    console.error("Failed to get registration:", error)
    throw new Error("Failed to get registration")
  }
}

/**
 * Gets a registration by token
 */
export async function getRegistrationByToken(token: string) {
  try {
    const result = await pool.query(
      `SELECT * FROM registrations 
       WHERE token = $1`,
      [token],
    )

    return result.rows[0] || null
  } catch (error) {
    console.error("Failed to get registration by token:", error)
    throw new Error("Failed to get registration by token")
  }
}

/**
 * Saves personal information for a registration
 */
export async function savePersonalInfo(registrationId: string, personalInfo: any): Promise<boolean> {
  try {
    // Check if personal info already exists
    const existingResult = await pool.query(
      `SELECT id FROM registration_personal_info 
       WHERE registration_id = $1`,
      [registrationId],
    )

    if (existingResult.rows.length > 0) {
      // Update existing record
      await pool.query(
        `UPDATE registration_personal_info 
         SET 
           first_name = $1,
           last_name = $2,
           middle_name = $3,
           date_of_birth = $4,
           gender = $5,
           phone_number = $6,
           address = $7,
           city = $8,
           state = $9,
           country = $10,
           postal_code = $11,
           updated_at = CURRENT_TIMESTAMP
         WHERE registration_id = $12`,
        [
          personalInfo.firstName,
          personalInfo.lastName,
          personalInfo.middleName,
          personalInfo.dateOfBirth,
          personalInfo.gender,
          personalInfo.phoneNumber,
          personalInfo.address,
          personalInfo.city,
          personalInfo.state,
          personalInfo.country,
          personalInfo.postalCode,
          registrationId,
        ],
      )
    } else {
      // Insert new record
      await pool.query(
        `INSERT INTO registration_personal_info 
         (registration_id, first_name, last_name, middle_name, date_of_birth, 
          gender, phone_number, address, city, state, country, postal_code) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          registrationId,
          personalInfo.firstName,
          personalInfo.lastName,
          personalInfo.middleName,
          personalInfo.dateOfBirth,
          personalInfo.gender,
          personalInfo.phoneNumber,
          personalInfo.address,
          personalInfo.city,
          personalInfo.state,
          personalInfo.country,
          personalInfo.postalCode,
        ],
      )
    }

    // Update registration status
    await updateRegistrationStatus(registrationId, RegistrationStatus.PERSONAL_INFO_COMPLETED)

    return true
  } catch (error) {
    console.error("Failed to save personal info:", error)
    return false
  }
}

/**
 * Saves employment information for a registration
 */
export async function saveEmploymentInfo(registrationId: string, employmentInfo: any): Promise<boolean> {
  try {
    // Check if employment info already exists
    const existingResult = await pool.query(
      `SELECT id FROM registration_employment_info 
       WHERE registration_id = $1`,
      [registrationId],
    )

    if (existingResult.rows.length > 0) {
      // Update existing record
      await pool.query(
        `UPDATE registration_employment_info 
         SET 
           department = $1,
           position = $2,
           employee_id = $3,
           start_date = $4,
           salary_grade = $5,
           supervisor_name = $6,
           supervisor_email = $7,
           updated_at = CURRENT_TIMESTAMP
         WHERE registration_id = $8`,
        [
          employmentInfo.department,
          employmentInfo.position,
          employmentInfo.employeeId,
          employmentInfo.startDate,
          employmentInfo.salaryGrade,
          employmentInfo.supervisorName,
          employmentInfo.supervisorEmail,
          registrationId,
        ],
      )
    } else {
      // Insert new record
      await pool.query(
        `INSERT INTO registration_employment_info 
         (registration_id, department, position, employee_id, start_date, 
          salary_grade, supervisor_name, supervisor_email) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          registrationId,
          employmentInfo.department,
          employmentInfo.position,
          employmentInfo.employeeId,
          employmentInfo.startDate,
          employmentInfo.salaryGrade,
          employmentInfo.supervisorName,
          employmentInfo.supervisorEmail,
        ],
      )
    }

    // Update registration status
    await updateRegistrationStatus(registrationId, RegistrationStatus.EMPLOYMENT_INFO_COMPLETED)

    return true
  } catch (error) {
    console.error("Failed to save employment info:", error)
    return false
  }
}

/**
 * Finalizes a registration
 */
export async function finalizeRegistration(registrationId: string): Promise<boolean> {
  try {
    // Update registration status
    await updateRegistrationStatus(registrationId, RegistrationStatus.COMPLETED)

    // In a real implementation, this would trigger additional processes
    // such as notifying administrators, creating user accounts, etc.

    return true
  } catch (error) {
    console.error("Failed to finalize registration:", error)
    return false
  }
}

/**
 * Gets the complete registration data
 */
export async function getCompleteRegistration(registrationId: string) {
  try {
    const registration = await getRegistrationById(registrationId)

    if (!registration) {
      return null
    }

    // Get personal info
    const personalInfoResult = await pool.query(
      `SELECT * FROM registration_personal_info 
       WHERE registration_id = $1`,
      [registrationId],
    )

    const personalInfo = personalInfoResult.rows[0] || null

    // Get employment info
    const employmentInfoResult = await pool.query(
      `SELECT * FROM registration_employment_info 
       WHERE registration_id = $1`,
      [registrationId],
    )

    const employmentInfo = employmentInfoResult.rows[0] || null

    // Get documents
    const documentsResult = await pool.query(
      `SELECT * FROM registration_documents 
       WHERE registration_id = $1`,
      [registrationId],
    )

    const documents = documentsResult.rows || []

    return {
      registration,
      personalInfo,
      employmentInfo,
      documents,
    }
  } catch (error) {
    console.error("Failed to get complete registration:", error)
    throw new Error("Failed to get complete registration")
  }
}
