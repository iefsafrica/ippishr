import { neon } from "@neondatabase/serverless"
import { generateId } from "@/lib/utils"

export interface Award {
  id: number
  award_id: string
  award_name: string
  employee_id: string
  employee_name: string
  company: string
  department: string
  award_date: string
  gift?: string
  cash_price?: number
  description?: string
  created_by?: string
  created_at: string
  updated_at: string
}

export interface AwardInput {
  award_name: string
  employee_id: string
  employee_name: string
  company: string
  department: string
  award_date: string
  gift?: string
  cash_price?: number | string
  description?: string
  created_by?: string
}

export class AwardService {
  private sql

  constructor() {
    this.sql = neon(process.env.DATABASE_URL!)
  }

  async getAwards(
    page = 1,
    limit = 10,
    search = "",
    company = "",
    department = "",
    startDate = "",
    endDate = "",
  ): Promise<{ awards: Award[]; total: number }> {
    try {
      const offset = (page - 1) * limit

      let whereClause = "1=1"
      const params: any[] = []
      let paramIndex = 1

      if (search) {
        whereClause += ` AND (
          award_name ILIKE $${paramIndex} OR
          employee_name ILIKE $${paramIndex} OR
          company ILIKE $${paramIndex} OR
          department ILIKE $${paramIndex}
        )`
        params.push(`%${search}%`)
        paramIndex++
      }

      if (company && company !== "all") {
        whereClause += ` AND company = $${paramIndex}`
        params.push(company)
        paramIndex++
      }

      if (department && department !== "all") {
        whereClause += ` AND department = $${paramIndex}`
        params.push(department)
        paramIndex++
      }

      if (startDate) {
        whereClause += ` AND award_date >= $${paramIndex}`
        params.push(startDate)
        paramIndex++
      }

      if (endDate) {
        whereClause += ` AND award_date <= $${paramIndex}`
        params.push(endDate)
        paramIndex++
      }

      // Count total records
      const countQuery = `SELECT COUNT(*) as total FROM awards WHERE ${whereClause}`
      const countResult = await this.sql(countQuery, params)
      const total = Number.parseInt(countResult[0].total)

      // Get paginated records
      const query = `
        SELECT * FROM awards 
        WHERE ${whereClause} 
        ORDER BY award_date DESC 
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `

      const result = await this.sql(query, [...params, limit, offset])

      return {
        awards: result,
        total,
      }
    } catch (error) {
      console.error("Error fetching awards:", error)
      throw new Error("Failed to fetch awards")
    }
  }

  async getAwardById(id: number): Promise<Award | null> {
    try {
      const query = "SELECT * FROM awards WHERE id = $1"
      const result = await this.sql(query, [id])

      if (result.length === 0) {
        return null
      }

      return result[0]
    } catch (error) {
      console.error(`Error fetching award with ID ${id}:`, error)
      throw new Error("Failed to fetch award")
    }
  }

  async createAward(awardData: AwardInput): Promise<Award> {
    try {
      const award_id = generateId("AWD")

      // Convert cash_price to number if it's a string
      let cashPrice = awardData.cash_price
      if (typeof cashPrice === "string" && cashPrice) {
        cashPrice = Number.parseFloat(cashPrice.replace(/[^0-9.]/g, ""))
      }

      const query = `
        INSERT INTO awards (
          award_id, award_name, employee_id, employee_name, company, department, 
          award_date, gift, cash_price, description, created_by
        ) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `

      const values = [
        award_id,
        awardData.award_name,
        awardData.employee_id,
        awardData.employee_name,
        awardData.company,
        awardData.department,
        awardData.award_date,
        awardData.gift || null,
        cashPrice || null,
        awardData.description || null,
        awardData.created_by || null,
      ]

      const result = await this.sql(query, values)
      return result[0]
    } catch (error) {
      console.error("Error creating award:", error)
      throw new Error("Failed to create award")
    }
  }

  async updateAward(id: number, awardData: Partial<AwardInput>): Promise<Award | null> {
    try {
      const updates: string[] = []
      const values: any[] = []
      let paramIndex = 1

      // Handle cash_price conversion
      if (awardData.cash_price !== undefined) {
        let cashPrice = awardData.cash_price
        if (typeof cashPrice === "string" && cashPrice) {
          cashPrice = Number.parseFloat(cashPrice.replace(/[^0-9.]/g, ""))
        }
        awardData.cash_price = cashPrice
      }

      // Build dynamic update query
      for (const [key, value] of Object.entries(awardData)) {
        if (value !== undefined) {
          // Convert camelCase to snake_case for database column names
          const columnName = key.replace(/([A-Z])/g, "_$1").toLowerCase()
          updates.push(`${columnName} = $${paramIndex}`)
          values.push(value)
          paramIndex++
        }
      }

      // Add updated_at timestamp
      updates.push(`updated_at = NOW()`)

      if (updates.length === 0) {
        return this.getAwardById(id)
      }

      const query = `
        UPDATE awards 
        SET ${updates.join(", ")} 
        WHERE id = $${paramIndex} 
        RETURNING *
      `

      const result = await this.sql(query, [...values, id])

      if (result.length === 0) {
        return null
      }

      return result[0]
    } catch (error) {
      console.error(`Error updating award with ID ${id}:`, error)
      throw new Error("Failed to update award")
    }
  }

  async deleteAward(id: number): Promise<boolean> {
    try {
      const query = "DELETE FROM awards WHERE id = $1 RETURNING id"
      const result = await this.sql(query, [id])
      return result.length > 0
    } catch (error) {
      console.error(`Error deleting award with ID ${id}:`, error)
      throw new Error("Failed to delete award")
    }
  }

  async getAwardsByEmployeeId(employeeId: string): Promise<Award[]> {
    try {
      const query = "SELECT * FROM awards WHERE employee_id = $1 ORDER BY award_date DESC"
      const result = await this.sql(query, [employeeId])
      return result
    } catch (error) {
      console.error(`Error fetching awards for employee ${employeeId}:`, error)
      throw new Error("Failed to fetch employee awards")
    }
  }

  async getCompanies(): Promise<string[]> {
    try {
      const query = "SELECT DISTINCT company FROM awards ORDER BY company"
      const result = await this.sql(query)
      return result.map((row: any) => row.company)
    } catch (error) {
      console.error("Error fetching companies:", error)
      throw new Error("Failed to fetch companies")
    }
  }

  async getDepartments(): Promise<string[]> {
    try {
      const query = "SELECT DISTINCT department FROM awards ORDER BY department"
      const result = await this.sql(query)
      return result.map((row: any) => row.department)
    } catch (error) {
      console.error("Error fetching departments:", error)
      throw new Error("Failed to fetch departments")
    }
  }
}

// Create and export a singleton instance
export const awardService = new AwardService()
