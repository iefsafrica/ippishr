import { neon } from "@neondatabase/serverless"

export interface Award {
  id: number
  award_id: string
  award_name: string
  employee_id: number
  employee_name: string
  company: string
  department: string
  award_date: string
  gift?: string
  cash_price?: number
  description?: string
  created_by?: string
  created_at: string
}

export interface AwardPagination {
  total: number
  totalPages: number
  currentPage: number
  limit: number
}

export interface AwardListResponse {
  awards: Award[]
  pagination: AwardPagination
}

// Add the missing AwardService export
export class AwardService {
  private sql: any

  constructor() {
    this.sql = neon(process.env.DATABASE_URL!)
  }

  async getAwards(
    page = 1,
    limit = 10,
    search?: string,
    company?: string,
    department?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<AwardListResponse> {
    try {
      const offset = (page - 1) * limit

      // Build the WHERE clause based on filters
      let whereClause = ""
      const params: any[] = []
      let paramIndex = 1

      if (search) {
        whereClause += `(award_name ILIKE $${paramIndex} OR employee_name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`
        params.push(`%${search}%`)
        paramIndex++
      }

      if (company && company !== "all") {
        if (whereClause) whereClause += " AND "
        whereClause += `company = $${paramIndex}`
        params.push(company)
        paramIndex++
      }

      if (department && department !== "all") {
        if (whereClause) whereClause += " AND "
        whereClause += `department = $${paramIndex}`
        params.push(department)
        paramIndex++
      }

      if (startDate) {
        if (whereClause) whereClause += " AND "
        whereClause += `award_date >= $${paramIndex}`
        params.push(startDate)
        paramIndex++
      }

      if (endDate) {
        if (whereClause) whereClause += " AND "
        whereClause += `award_date <= $${paramIndex}`
        params.push(endDate)
        paramIndex++
      }

      // Construct the final query
      const whereStatement = whereClause ? `WHERE ${whereClause}` : ""

      // Get total count for pagination
      const countQuery = `SELECT COUNT(*) FROM awards ${whereStatement}`
      const countResult = await this.sql.raw(countQuery, params)
      const total = Number.parseInt(countResult.rows[0].count)

      // Get awards with pagination
      const query = `
        SELECT * FROM awards
        ${whereStatement}
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `
      const result = await this.sql.raw(query, params)

      const awards = result.rows.map((row: any) => ({
        id: row.id,
        award_id: row.award_id,
        award_name: row.award_name,
        employee_id: row.employee_id,
        employee_name: row.employee_name,
        company: row.company,
        department: row.department,
        award_date: row.award_date,
        gift: row.gift,
        cash_price: row.cash_price,
        description: row.description,
        created_by: row.created_by,
        created_at: row.created_at,
      }))

      return {
        awards,
        pagination: {
          total,
          totalPages: Math.ceil(total / limit),
          currentPage: page,
          limit,
        },
      }
    } catch (error) {
      console.error("Error fetching awards:", error)
      throw error
    }
  }

  async getAwardById(id: number): Promise<Award | null> {
    try {
      const result = await this.sql`SELECT * FROM awards WHERE id = ${id}`

      if (result.length === 0) {
        return null
      }

      return {
        id: result[0].id,
        award_id: result[0].award_id,
        award_name: result[0].award_name,
        employee_id: result[0].employee_id,
        employee_name: result[0].employee_name,
        company: result[0].company,
        department: result[0].department,
        award_date: result[0].award_date,
        gift: result[0].gift,
        cash_price: result[0].cash_price,
        description: result[0].description,
        created_by: result[0].created_by,
        created_at: result[0].created_at,
      }
    } catch (error) {
      console.error("Error fetching award by ID:", error)
      throw error
    }
  }

  async createAward(awardData: Omit<Award, "id" | "created_at">): Promise<Award> {
    try {
      // Generate a unique award ID
      const awardId = `AWD-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000)}`

      const result = await this.sql`
        INSERT INTO awards (
          award_id, award_name, employee_id, employee_name, 
          company, department, award_date, gift, 
          cash_price, description, created_by
        ) VALUES (
          ${awardId}, ${awardData.award_name}, ${awardData.employee_id}, ${awardData.employee_name},
          ${awardData.company}, ${awardData.department}, ${awardData.award_date}, ${awardData.gift || null},
          ${awardData.cash_price || null}, ${awardData.description || null}, ${awardData.created_by || null}
        ) RETURNING *
      `

      return {
        id: result[0].id,
        award_id: result[0].award_id,
        award_name: result[0].award_name,
        employee_id: result[0].employee_id,
        employee_name: result[0].employee_name,
        company: result[0].company,
        department: result[0].department,
        award_date: result[0].award_date,
        gift: result[0].gift,
        cash_price: result[0].cash_price,
        description: result[0].description,
        created_by: result[0].created_by,
        created_at: result[0].created_at,
      }
    } catch (error) {
      console.error("Error creating award:", error)
      throw error
    }
  }

  async updateAward(id: number, awardData: Partial<Award>): Promise<Award> {
    try {
      // Build the SET clause dynamically based on provided fields
      const updateFields: string[] = []
      const values: any[] = []

      Object.entries(awardData).forEach(([key, value]) => {
        // Skip id and created_at as they shouldn't be updated
        if (key !== "id" && key !== "created_at" && key !== "award_id") {
          updateFields.push(`${key} = $${updateFields.length + 1}`)
          values.push(value === "" ? null : value)
        }
      })

      if (updateFields.length === 0) {
        throw new Error("No fields to update")
      }

      // Add the ID as the last parameter
      values.push(id)

      const query = `
        UPDATE awards 
        SET ${updateFields.join(", ")} 
        WHERE id = $${values.length} 
        RETURNING *
      `

      const result = await this.sql.raw(query, values)

      if (result.rows.length === 0) {
        throw new Error("Award not found")
      }

      const row = result.rows[0]
      return {
        id: row.id,
        award_id: row.award_id,
        award_name: row.award_name,
        employee_id: row.employee_id,
        employee_name: row.employee_name,
        company: row.company,
        department: row.department,
        award_date: row.award_date,
        gift: row.gift,
        cash_price: row.cash_price,
        description: row.description,
        created_by: row.created_by,
        created_at: row.created_at,
      }
    } catch (error) {
      console.error("Error updating award:", error)
      throw error
    }
  }

  async deleteAward(id: number): Promise<void> {
    try {
      const result = await this.sql`DELETE FROM awards WHERE id = ${id}`

      if (result.count === 0) {
        throw new Error("Award not found")
      }
    } catch (error) {
      console.error("Error deleting award:", error)
      throw error
    }
  }

  async getAwardsByEmployeeId(employeeId: number): Promise<Award[]> {
    try {
      const result = await this.sql`SELECT * FROM awards WHERE employee_id = ${employeeId} ORDER BY award_date DESC`

      return result.map((row: any) => ({
        id: row.id,
        award_id: row.award_id,
        award_name: row.award_name,
        employee_id: row.employee_id,
        employee_name: row.employee_name,
        company: row.company,
        department: row.department,
        award_date: row.award_date,
        gift: row.gift,
        cash_price: row.cash_price,
        description: row.description,
        created_by: row.created_by,
        created_at: row.created_at,
      }))
    } catch (error) {
      console.error("Error fetching awards by employee ID:", error)
      throw error
    }
  }
}

// Keep the existing functions for backward compatibility
export async function getAwards(
  page = 1,
  limit = 10,
  search?: string,
  company?: string,
  department?: string,
  startDate?: string,
  endDate?: string,
): Promise<AwardListResponse> {
  const awardService = new AwardService()
  return awardService.getAwards(page, limit, search, company, department, startDate, endDate)
}

export async function getAwardById(id: number): Promise<Award | null> {
  const awardService = new AwardService()
  return awardService.getAwardById(id)
}

export async function createAward(awardData: Omit<Award, "id" | "created_at">): Promise<Award> {
  const awardService = new AwardService()
  return awardService.createAward(awardData)
}

export async function updateAward(id: number, awardData: Partial<Award>): Promise<Award> {
  const awardService = new AwardService()
  return awardService.updateAward(id, awardData)
}

export async function deleteAward(id: number): Promise<void> {
  const awardService = new AwardService()
  return awardService.deleteAward(id)
}

export async function getAwardsByEmployeeId(employeeId: number): Promise<Award[]> {
  const awardService = new AwardService()
  return awardService.getAwardsByEmployeeId(employeeId)
}
