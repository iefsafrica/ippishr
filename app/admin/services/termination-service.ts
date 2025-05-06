import { sql } from "@/lib/db-connection"

export interface Termination {
  id: number
  employee_id: string
  company: string
  notice_date: string
  termination_date: string
  reason: string
  created_at?: string
  updated_at?: string
}

export interface TerminationInput {
  employee_id: string
  company: string
  notice_date: string
  termination_date: string
  reason: string
}

export class TerminationService {
  async getTerminations(): Promise<Termination[]> {
    try {
      const result = await sql<Termination[]>`
        SELECT * FROM terminations ORDER BY created_at DESC
      `
      return result
    } catch (error) {
      console.error("Error fetching terminations:", error)
      throw error
    }
  }

  async getTerminationById(id: number): Promise<Termination | null> {
    try {
      const result = await sql<Termination[]>`
        SELECT * FROM terminations WHERE id = ${id}
      `
      return result.length > 0 ? result[0] : null
    } catch (error) {
      console.error(`Error fetching termination with id ${id}:`, error)
      throw error
    }
  }

  async createTermination(data: TerminationInput): Promise<Termination> {
    try {
      const result = await sql<Termination[]>`
        INSERT INTO terminations (
          employee_id, company, notice_date, termination_date, reason
        ) VALUES (
          ${data.employee_id}, ${data.company}, ${data.notice_date}, 
          ${data.termination_date}, ${data.reason}
        )
        RETURNING *
      `
      return result[0]
    } catch (error) {
      console.error("Error creating termination:", error)
      throw error
    }
  }

  async updateTermination(id: number, data: Partial<TerminationInput>): Promise<Termination | null> {
    try {
      // Build the SET part of the query dynamically based on provided fields
      const updates: string[] = []
      const values: any[] = []

      if (data.employee_id !== undefined) {
        updates.push("employee_id = $1")
        values.push(data.employee_id)
      }

      if (data.company !== undefined) {
        updates.push(`company = $${values.length + 1}`)
        values.push(data.company)
      }

      if (data.notice_date !== undefined) {
        updates.push(`notice_date = $${values.length + 1}`)
        values.push(data.notice_date)
      }

      if (data.termination_date !== undefined) {
        updates.push(`termination_date = $${values.length + 1}`)
        values.push(data.termination_date)
      }

      if (data.reason !== undefined) {
        updates.push(`reason = $${values.length + 1}`)
        values.push(data.reason)
      }

      if (updates.length === 0) {
        return this.getTerminationById(id)
      }

      // Add the id as the last parameter
      values.push(id)

      const updateQuery = `
        UPDATE terminations 
        SET ${updates.join(", ")}, updated_at = NOW() 
        WHERE id = $${values.length} 
        RETURNING *
      `

      const result = await sql.raw<Termination[]>(updateQuery, values)
      return result.length > 0 ? result[0] : null
    } catch (error) {
      console.error(`Error updating termination with id ${id}:`, error)
      throw error
    }
  }

  async deleteTermination(id: number): Promise<boolean> {
    try {
      const result = await sql`
        DELETE FROM terminations WHERE id = ${id}
      `
      return true
    } catch (error) {
      console.error(`Error deleting termination with id ${id}:`, error)
      throw error
    }
  }

  async searchTerminations(query: string): Promise<Termination[]> {
    try {
      const searchQuery = `%${query}%`
      const result = await sql<Termination[]>`
        SELECT * FROM terminations 
        WHERE 
          employee_id ILIKE ${searchQuery} OR 
          company ILIKE ${searchQuery} OR
          reason ILIKE ${searchQuery}
        ORDER BY created_at DESC
      `
      return result
    } catch (error) {
      console.error(`Error searching terminations with query ${query}:`, error)
      throw error
    }
  }
}
