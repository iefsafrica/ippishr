import { neon } from "@neondatabase/serverless"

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
  private sql = neon(process.env.DATABASE_URL!)

  async setupTerminationsTable() {
    try {
      // Check if table exists
      const tableExists = await this.sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public'
          AND table_name = 'terminations'
        );
      `

      if (!tableExists[0].exists) {
        // Create table if it doesn't exist
        await this.sql`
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
      const terminations = await this.sql`
        SELECT * FROM terminations
        ORDER BY created_at DESC
      `
      return { success: true, data: terminations }
    } catch (error) {
      console.error("Error fetching terminations:", error)
      return { success: false, message: "Failed to fetch terminations" }
    }
  }

  async getTerminationById(id: number) {
    try {
      const terminations = await this.sql`
        SELECT * FROM terminations
        WHERE id = ${id}
      `

      if (terminations.length === 0) {
        return { success: false, message: "Termination not found" }
      }

      return { success: true, data: terminations[0] }
    } catch (error) {
      console.error("Error fetching termination:", error)
      return { success: false, message: "Failed to fetch termination" }
    }
  }

  async createTermination(termination: Omit<Termination, "id" | "created_at">) {
    try {
      const result = await this.sql`
        INSERT INTO terminations (
          employee_id, company, notice_date, termination_date, reason
        ) VALUES (
          ${termination.employee_id}, 
          ${termination.company}, 
          ${termination.notice_date}, 
          ${termination.termination_date}, 
          ${termination.reason}
        )
        RETURNING *
      `

      return { success: true, data: result[0] }
    } catch (error) {
      console.error("Error creating termination:", error)
      return { success: false, message: "Failed to create termination" }
    }
  }

  async updateTermination(id: number, termination: Partial<Omit<Termination, "id" | "created_at">>) {
    try {
      // Build the SET part of the query dynamically
      const updates = []

      if (termination.employee_id !== undefined) {
        updates.push(this.sql`employee_id = ${termination.employee_id}`)
      }

      if (termination.company !== undefined) {
        updates.push(this.sql`company = ${termination.company}`)
      }

      if (termination.notice_date !== undefined) {
        updates.push(this.sql`notice_date = ${termination.notice_date}`)
      }

      if (termination.termination_date !== undefined) {
        updates.push(this.sql`termination_date = ${termination.termination_date}`)
      }

      if (termination.reason !== undefined) {
        updates.push(this.sql`reason = ${termination.reason}`)
      }

      if (updates.length === 0) {
        return { success: false, message: "No fields to update" }
      }

      // Join the updates with commas
      const setClause = updates.join(", ")

      // Execute the update query
      const result = await this.sql`
        UPDATE terminations
        SET ${this.sql.unsafe(setClause)}
        WHERE id = ${id}
        RETURNING *
      `

      if (result.length === 0) {
        return { success: false, message: "Termination not found" }
      }

      return { success: true, data: result[0] }
    } catch (error) {
      console.error("Error updating termination:", error)
      return { success: false, message: "Failed to update termination" }
    }
  }

  async deleteTermination(id: number) {
    try {
      const result = await this.sql`
        DELETE FROM terminations
        WHERE id = ${id}
        RETURNING *
      `

      if (result.length === 0) {
        return { success: false, message: "Termination not found" }
      }

      return { success: true, data: result[0] }
    } catch (error) {
      console.error("Error deleting termination:", error)
      return { success: false, message: "Failed to delete termination" }
    }
  }

  async searchTerminations(query: string) {
    try {
      const searchPattern = `%${query}%`

      const result = await this.sql`
        SELECT * FROM terminations
        WHERE 
          employee_id ILIKE ${searchPattern} OR
          company ILIKE ${searchPattern}
        ORDER BY created_at DESC
      `

      return { success: true, data: result }
    } catch (error) {
      console.error("Error searching terminations:", error)
      return { success: false, message: "Failed to search terminations" }
    }
  }
}

export const terminationService = new TerminationService()
