import { neon } from "@neondatabase/serverless"
import { db } from "@/lib/db"

export interface Termination {
  id: number
  employee_id: string
  company: string
  notice_date: string
  termination_date: string
  reason: string
  created_at: string
}

export class TerminationService {
  async setupTerminationsTable() {
    const sql = neon(process.env.DATABASE_URL!)

    try {
      // Check if table exists
      const tableExists = await sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public'
          AND table_name = 'terminations'
        );
      `

      if (!tableExists[0].exists) {
        // Create table if it doesn't exist
        await sql`
          CREATE TABLE terminations (
            id SERIAL PRIMARY KEY,
            employee_id VARCHAR(255) NOT NULL,
            company VARCHAR(255) NOT NULL,
            notice_date DATE NOT NULL,
            termination_date DATE NOT NULL,
            reason TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
        `
        return { success: true, message: "Terminations table created successfully" }
      }

      return { success: true, message: "Terminations table already exists" }
    } catch (error) {
      console.error("Error setting up terminations table:", error)
      return { success: false, message: "Failed to set up terminations table" }
    }
  }

  async getAllTerminations() {
    try {
      const result = await db.query(`
        SELECT * FROM terminations
        ORDER BY created_at DESC
      `)
      return { success: true, data: result.rows }
    } catch (error) {
      console.error("Error fetching terminations:", error)
      return { success: false, message: "Failed to fetch terminations" }
    }
  }

  async getTerminationById(id: number) {
    try {
      const result = await db.query(
        `
        SELECT * FROM terminations
        WHERE id = $1
      `,
        [id],
      )

      if (result.rows.length === 0) {
        return { success: false, message: "Termination not found" }
      }

      return { success: true, data: result.rows[0] }
    } catch (error) {
      console.error("Error fetching termination:", error)
      return { success: false, message: "Failed to fetch termination" }
    }
  }

  async createTermination(termination: Omit<Termination, "id" | "created_at">) {
    try {
      const result = await db.query(
        `
        INSERT INTO terminations (employee_id, company, notice_date, termination_date, reason)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `,
        [
          termination.employee_id,
          termination.company,
          termination.notice_date,
          termination.termination_date,
          termination.reason,
        ],
      )

      return { success: true, data: result.rows[0] }
    } catch (error) {
      console.error("Error creating termination:", error)
      return { success: false, message: "Failed to create termination" }
    }
  }

  async updateTermination(id: number, termination: Partial<Omit<Termination, "id" | "created_at">>) {
    try {
      const updateFields = []
      const values = []
      let paramIndex = 1

      if (termination.employee_id !== undefined) {
        updateFields.push(`employee_id = $${paramIndex++}`)
        values.push(termination.employee_id)
      }

      if (termination.company !== undefined) {
        updateFields.push(`company = $${paramIndex++}`)
        values.push(termination.company)
      }

      if (termination.notice_date !== undefined) {
        updateFields.push(`notice_date = $${paramIndex++}`)
        values.push(termination.notice_date)
      }

      if (termination.termination_date !== undefined) {
        updateFields.push(`termination_date = $${paramIndex++}`)
        values.push(termination.termination_date)
      }

      if (termination.reason !== undefined) {
        updateFields.push(`reason = $${paramIndex++}`)
        values.push(termination.reason)
      }

      if (updateFields.length === 0) {
        return { success: false, message: "No fields to update" }
      }

      values.push(id)

      const result = await db.query(
        `
        UPDATE terminations
        SET ${updateFields.join(", ")}
        WHERE id = $${paramIndex}
        RETURNING *
      `,
        values,
      )

      if (result.rows.length === 0) {
        return { success: false, message: "Termination not found" }
      }

      return { success: true, data: result.rows[0] }
    } catch (error) {
      console.error("Error updating termination:", error)
      return { success: false, message: "Failed to update termination" }
    }
  }

  async deleteTermination(id: number) {
    try {
      const result = await db.query(
        `
        DELETE FROM terminations
        WHERE id = $1
        RETURNING *
      `,
        [id],
      )

      if (result.rows.length === 0) {
        return { success: false, message: "Termination not found" }
      }

      return { success: true, data: result.rows[0] }
    } catch (error) {
      console.error("Error deleting termination:", error)
      return { success: false, message: "Failed to delete termination" }
    }
  }

  async searchTerminations(query: string) {
    try {
      const result = await db.query(
        `
        SELECT * FROM terminations
        WHERE 
          employee_id ILIKE $1 OR
          company ILIKE $1
        ORDER BY created_at DESC
      `,
        [`%${query}%`],
      )

      return { success: true, data: result.rows }
    } catch (error) {
      console.error("Error searching terminations:", error)
      return { success: false, message: "Failed to search terminations" }
    }
  }
}

export const terminationService = new TerminationService()
