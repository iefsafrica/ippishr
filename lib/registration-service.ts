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
export async function updateRegistrationStatus(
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
