import { neon } from "@neondatabase/serverless"
import { generateId } from "@/lib/utils"

export interface Promotion {
  id: string
  employeeId: string
  employee: string
  company: string
  promotionTitle: string
  previousPosition: string
  date: string
  details?: string
  approvedBy?: string
  approvedDate?: string
  createdBy?: string
  createdAt?: string
  updatedAt?: string
}

export class PromotionService {
  private sql: ReturnType<typeof neon>

  constructor() {
    this.sql = neon(process.env.DATABASE_URL!)
  }

  async getPromotions(filters?: {
    search?: string
    dateFrom?: string
    dateTo?: string
    company?: string
  }): Promise<Promotion[]> {
    try {
      let query = `
        SELECT 
          promotion_id as id, 
          employee_id as "employeeId", 
          employee, 
          company, 
          promotion_title as "promotionTitle", 
          previous_position as "previousPosition", 
          date::text, 
          details, 
          approved_by as "approvedBy", 
          approved_date::text as "approvedDate", 
          created_by as "createdBy", 
          created_at::text as "createdAt", 
          updated_at::text as "updatedAt"
        FROM promotions
        WHERE 1=1
      `
      const params: any[] = []
      let paramIndex = 1

      if (filters?.search) {
        query += ` AND (
          employee ILIKE $${paramIndex} 
          OR company ILIKE $${paramIndex} 
          OR promotion_title ILIKE $${paramIndex}
          OR employee_id ILIKE $${paramIndex}
        )`
        params.push(`%${filters.search}%`)
        paramIndex++
      }

      if (filters?.company) {
        query += ` AND company ILIKE $${paramIndex}`
        params.push(`%${filters.company}%`)
        paramIndex++
      }

      if (filters?.dateFrom) {
        query += ` AND date >= $${paramIndex}::timestamp`
        params.push(filters.dateFrom)
        paramIndex++
      }

      if (filters?.dateTo) {
        query += ` AND date <= $${paramIndex}::timestamp`
        params.push(filters.dateTo)
        paramIndex++
      }

      query += ` ORDER BY date DESC`

      const result = await this.sql(query, params)
      return result as Promotion[]
    } catch (error) {
      console.error("Error fetching promotions:", error)
      throw new Error("Failed to fetch promotions")
    }
  }

  async getPromotionById(id: string): Promise<Promotion | null> {
    try {
      const query = `
        SELECT 
          promotion_id as id, 
          employee_id as "employeeId", 
          employee, 
          company, 
          promotion_title as "promotionTitle", 
          previous_position as "previousPosition", 
          date::text, 
          details, 
          approved_by as "approvedBy", 
          approved_date::text as "approvedDate", 
          created_by as "createdBy", 
          created_at::text as "createdAt", 
          updated_at::text as "updatedAt"
        FROM promotions
        WHERE promotion_id = $1
      `
      const result = await this.sql(query, [id])

      if (result.length === 0) {
        return null
      }

      return result[0] as Promotion
    } catch (error) {
      console.error(`Error fetching promotion with ID ${id}:`, error)
      throw new Error("Failed to fetch promotion")
    }
  }

  async createPromotion(promotion: Omit<Promotion, "id" | "createdAt" | "updatedAt">): Promise<Promotion> {
    try {
      const promotionId = generateId("PROM")

      const query = `
        INSERT INTO promotions (
          promotion_id, 
          employee_id, 
          employee, 
          company, 
          promotion_title, 
          previous_position, 
          date, 
          details, 
          created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING 
          promotion_id as id, 
          employee_id as "employeeId", 
          employee, 
          company, 
          promotion_title as "promotionTitle", 
          previous_position as "previousPosition", 
          date::text, 
          details, 
          approved_by as "approvedBy", 
          approved_date::text as "approvedDate", 
          created_by as "createdBy", 
          created_at::text as "createdAt", 
          updated_at::text as "updatedAt"
      `

      const result = await this.sql(query, [
        promotionId,
        promotion.employeeId,
        promotion.employee,
        promotion.company,
        promotion.promotionTitle,
        promotion.previousPosition,
        promotion.date,
        promotion.details || null,
        promotion.createdBy || "admin",
      ])

      return result[0] as Promotion
    } catch (error) {
      console.error("Error creating promotion:", error)
      throw new Error("Failed to create promotion")
    }
  }

  async updatePromotion(id: string, updates: Partial<Promotion>): Promise<Promotion> {
    try {
      // Build dynamic update query based on provided fields
      const updateFields: string[] = []
      const values: any[] = []
      let paramIndex = 1

      if (updates.employee !== undefined) {
        updateFields.push(`employee = $${paramIndex++}`)
        values.push(updates.employee)
      }

      if (updates.employeeId !== undefined) {
        updateFields.push(`employee_id = $${paramIndex++}`)
        values.push(updates.employeeId)
      }

      if (updates.company !== undefined) {
        updateFields.push(`company = $${paramIndex++}`)
        values.push(updates.company)
      }

      if (updates.promotionTitle !== undefined) {
        updateFields.push(`promotion_title = $${paramIndex++}`)
        values.push(updates.promotionTitle)
      }

      if (updates.previousPosition !== undefined) {
        updateFields.push(`previous_position = $${paramIndex++}`)
        values.push(updates.previousPosition)
      }

      if (updates.date !== undefined) {
        updateFields.push(`date = $${paramIndex++}`)
        values.push(updates.date)
      }

      if (updates.details !== undefined) {
        updateFields.push(`details = $${paramIndex++}`)
        values.push(updates.details)
      }

      if (updates.approvedBy !== undefined) {
        updateFields.push(`approved_by = $${paramIndex++}`)
        values.push(updates.approvedBy)
      }

      if (updates.approvedDate !== undefined) {
        updateFields.push(`approved_date = $${paramIndex++}`)
        values.push(updates.approvedDate)
      }

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = NOW()`)

      // Add the ID as the last parameter
      values.push(id)

      const query = `
        UPDATE promotions
        SET ${updateFields.join(", ")}
        WHERE promotion_id = $${paramIndex}
        RETURNING 
          promotion_id as id, 
          employee_id as "employeeId", 
          employee, 
          company, 
          promotion_title as "promotionTitle", 
          previous_position as "previousPosition", 
          date::text, 
          details, 
          approved_by as "approvedBy", 
          approved_date::text as "approvedDate", 
          created_by as "createdBy", 
          created_at::text as "createdAt", 
          updated_at::text as "updatedAt"
      `

      const result = await this.sql(query, values)

      if (result.length === 0) {
        throw new Error(`Promotion with ID ${id} not found`)
      }

      return result[0] as Promotion
    } catch (error) {
      console.error(`Error updating promotion with ID ${id}:`, error)
      throw new Error("Failed to update promotion")
    }
  }

  async deletePromotion(id: string): Promise<boolean> {
    try {
      const query = `
        DELETE FROM promotions
        WHERE promotion_id = $1
        RETURNING id
      `

      const result = await this.sql(query, [id])
      return result.length > 0
    } catch (error) {
      console.error(`Error deleting promotion with ID ${id}:`, error)
      throw new Error("Failed to delete promotion")
    }
  }

  async getPromotionsByEmployeeId(employeeId: string): Promise<Promotion[]> {
    try {
      const query = `
        SELECT 
          promotion_id as id, 
          employee_id as "employeeId", 
          employee, 
          company, 
          promotion_title as "promotionTitle", 
          previous_position as "previousPosition", 
          date::text, 
          details, 
          approved_by as "approvedBy", 
          approved_date::text as "approvedDate", 
          created_by as "createdBy", 
          created_at::text as "createdAt", 
          updated_at::text as "updatedAt"
        FROM promotions
        WHERE employee_id = $1
        ORDER BY date DESC
      `

      const result = await this.sql(query, [employeeId])
      return result as Promotion[]
    } catch (error) {
      console.error(`Error fetching promotions for employee ${employeeId}:`, error)
      throw new Error("Failed to fetch employee promotions")
    }
  }
}

// Create and export a singleton instance
export const promotionService = new PromotionService()
