import { neon } from "@neondatabase/serverless"
import { generateId } from "@/lib/utils"

export interface Award {
  id: number
  awardId: string
  awardName: string
  employeeId: string
  employee: string
  company: string
  department: string
  awardDate: Date
  description?: string
  giftItem?: string
  cashPrice?: string
  createdBy?: string
  createdAt: Date
  updatedAt: Date
}

export interface AwardInput {
  awardName: string
  employeeId: string
  employee: string
  company: string
  department: string
  awardDate: Date
  description?: string
  giftItem?: string
  cashPrice?: string
  createdBy?: string
}

export interface AwardFilter {
  search?: string
  company?: string
  department?: string
  startDate?: Date
  endDate?: Date
  page?: number
  limit?: number
}

export class AwardService {
  private sql

  constructor() {
    this.sql = neon(process.env.DATABASE_URL!)
  }

  async createAward(awardData: AwardInput): Promise<Award> {
    const awardId = generateId("award")

    const query = `
      INSERT INTO awards (
        award_id, award_name, employee_id, employee, company, department, 
        award_date, description, gift_item, cash_price, created_by
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `

    const values = [
      awardId,
      awardData.awardName,
      awardData.employeeId,
      awardData.employee,
      awardData.company,
      awardData.department,
      awardData.awardDate,
      awardData.description || null,
      awardData.giftItem || null,
      awardData.cashPrice || null,
      awardData.createdBy || null,
    ]

    try {
      const result = await this.sql(query, values)
      return this.mapAward(result[0])
    } catch (error) {
      console.error("Error creating award:", error)
      throw new Error("Failed to create award")
    }
  }

  async getAwards(filter: AwardFilter = {}): Promise<{ awards: Award[]; total: number }> {
    const { search = "", company = "", department = "", startDate, endDate, page = 1, limit = 10 } = filter

    const offset = (page - 1) * limit

    let whereClause = "1=1"
    const params: any[] = []
    let paramIndex = 1

    if (search) {
      whereClause += ` AND (
        award_name ILIKE $${paramIndex} OR
        employee ILIKE $${paramIndex} OR
        company ILIKE $${paramIndex} OR
        department ILIKE $${paramIndex}
      )`
      params.push(`%${search}%`)
      paramIndex++
    }

    if (company) {
      whereClause += ` AND company ILIKE $${paramIndex}`
      params.push(`%${company}%`)
      paramIndex++
    }

    if (department) {
      whereClause += ` AND department ILIKE $${paramIndex}`
      params.push(`%${department}%`)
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

    const countQuery = `SELECT COUNT(*) as total FROM awards WHERE ${whereClause}`
    const dataQuery = `
      SELECT * FROM awards 
      WHERE ${whereClause} 
      ORDER BY award_date DESC 
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `

    try {
      const [countResult, dataResult] = await Promise.all([
        this.sql(countQuery, params),
        this.sql(dataQuery, [...params, limit, offset]),
      ])

      const total = Number.parseInt(countResult[0].total)
      const awards = dataResult.map(this.mapAward)

      return { awards, total }
    } catch (error) {
      console.error("Error fetching awards:", error)
      throw new Error("Failed to fetch awards")
    }
  }

  async getAwardById(awardId: string): Promise<Award | null> {
    const query = "SELECT * FROM awards WHERE award_id = $1"

    try {
      const result = await this.sql(query, [awardId])

      if (result.length === 0) {
        return null
      }

      return this.mapAward(result[0])
    } catch (error) {
      console.error(`Error fetching award ${awardId}:`, error)
      throw new Error("Failed to fetch award")
    }
  }

  async updateAward(awardId: string, awardData: Partial<AwardInput>): Promise<Award | null> {
    const updates: string[] = []
    const values: any[] = []
    let paramIndex = 1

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
      return this.getAwardById(awardId)
    }

    const query = `
      UPDATE awards 
      SET ${updates.join(", ")} 
      WHERE award_id = $${paramIndex} 
      RETURNING *
    `

    try {
      const result = await this.sql(query, [...values, awardId])

      if (result.length === 0) {
        return null
      }

      return this.mapAward(result[0])
    } catch (error) {
      console.error(`Error updating award ${awardId}:`, error)
      throw new Error("Failed to update award")
    }
  }

  async deleteAward(awardId: string): Promise<boolean> {
    const query = "DELETE FROM awards WHERE award_id = $1 RETURNING id"

    try {
      const result = await this.sql(query, [awardId])
      return result.length > 0
    } catch (error) {
      console.error(`Error deleting award ${awardId}:`, error)
      throw new Error("Failed to delete award")
    }
  }

  async getAwardsByEmployeeId(employeeId: string): Promise<Award[]> {
    const query = "SELECT * FROM awards WHERE employee_id = $1 ORDER BY award_date DESC"

    try {
      const result = await this.sql(query, [employeeId])
      return result.map(this.mapAward)
    } catch (error) {
      console.error(`Error fetching awards for employee ${employeeId}:`, error)
      throw new Error("Failed to fetch employee awards")
    }
  }

  private mapAward(row: any): Award {
    return {
      id: row.id,
      awardId: row.award_id,
      awardName: row.award_name,
      employeeId: row.employee_id,
      employee: row.employee,
      company: row.company,
      department: row.department,
      awardDate: new Date(row.award_date),
      description: row.description,
      giftItem: row.gift_item,
      cashPrice: row.cash_price,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }
  }
}
