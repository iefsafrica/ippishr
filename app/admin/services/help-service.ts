import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export interface FAQ {
  id: number
  question: string
  answer: string
  category: string
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface UserGuide {
  id: number
  title: string
  description: string
  file_path: string
  file_size: string
  file_type: string
  category: string
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface SupportTicket {
  id: number
  name: string
  email: string
  subject: string
  message: string
  status: string
  created_at: string
  updated_at: string
  assigned_to: string | null
  resolved_at: string | null
}

export class HelpService {
  // FAQ Methods
  async getAllFaqs(category?: string, search?: string): Promise<FAQ[]> {
    let query = "SELECT * FROM faqs WHERE is_published = true"
    const params: any[] = []

    if (category) {
      query += " AND category = $1"
      params.push(category)
    }

    if (search) {
      const searchParam = `%${search}%`
      if (params.length > 0) {
        query += " AND (question ILIKE $2 OR answer ILIKE $2)"
        params.push(searchParam)
      } else {
        query += " AND (question ILIKE $1 OR answer ILIKE $1)"
        params.push(searchParam)
      }
    }

    query += " ORDER BY id ASC"

    return await sql(query, params)
  }

  async getFaqById(id: number): Promise<FAQ | null> {
    const result = await sql("SELECT * FROM faqs WHERE id = $1", [id])
    return result.length > 0 ? result[0] : null
  }

  async createFaq(data: {
    question: string
    answer: string
    category?: string
    is_published?: boolean
  }): Promise<FAQ> {
    const { question, answer, category = "general", is_published = true } = data

    const result = await sql(
      `INSERT INTO faqs (question, answer, category, is_published) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [question, answer, category, is_published],
    )

    return result[0]
  }

  async updateFaq(
    id: number,
    data: {
      question?: string
      answer?: string
      category?: string
      is_published?: boolean
    },
  ): Promise<FAQ | null> {
    // Check if FAQ exists
    const existingFaq = await this.getFaqById(id)
    if (!existingFaq) return null

    // Build the update query dynamically
    const updates: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (data.question !== undefined) {
      updates.push(`question = $${paramCount++}`)
      values.push(data.question)
    }

    if (data.answer !== undefined) {
      updates.push(`answer = $${paramCount++}`)
      values.push(data.answer)
    }

    if (data.category !== undefined) {
      updates.push(`category = $${paramCount++}`)
      values.push(data.category)
    }

    if (data.is_published !== undefined) {
      updates.push(`is_published = $${paramCount++}`)
      values.push(data.is_published)
    }

    if (updates.length === 0) return existingFaq

    updates.push(`updated_at = CURRENT_TIMESTAMP`)

    // Add the ID as the last parameter
    values.push(id)

    const updateQuery = `
      UPDATE faqs 
      SET ${updates.join(", ")} 
      WHERE id = $${paramCount} 
      RETURNING *
    `

    const result = await sql(updateQuery, values)
    return result[0]
  }

  async deleteFaq(id: number): Promise<boolean> {
    const existingFaq = await this.getFaqById(id)
    if (!existingFaq) return false

    await sql("DELETE FROM faqs WHERE id = $1", [id])
    return true
  }

  // User Guide Methods
  async getAllUserGuides(category?: string, search?: string): Promise<UserGuide[]> {
    let query = "SELECT * FROM user_guides WHERE is_published = true"
    const params: any[] = []

    if (category) {
      query += " AND category = $1"
      params.push(category)
    }

    if (search) {
      const searchParam = `%${search}%`
      if (params.length > 0) {
        query += " AND (title ILIKE $2 OR description ILIKE $2)"
        params.push(searchParam)
      } else {
        query += " AND (title ILIKE $1 OR description ILIKE $1)"
        params.push(searchParam)
      }
    }

    query += " ORDER BY id ASC"

    return await sql(query, params)
  }

  async getUserGuideById(id: number): Promise<UserGuide | null> {
    const result = await sql("SELECT * FROM user_guides WHERE id = $1", [id])
    return result.length > 0 ? result[0] : null
  }

  async createUserGuide(data: {
    title: string
    description: string
    file_path: string
    file_size: string
    file_type: string
    category?: string
    is_published?: boolean
  }): Promise<UserGuide> {
    const { title, description, file_path, file_size, file_type, category = "general", is_published = true } = data

    const result = await sql(
      `INSERT INTO user_guides (title, description, file_path, file_size, file_type, category, is_published) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [title, description, file_path, file_size, file_type, category, is_published],
    )

    return result[0]
  }

  async updateUserGuide(
    id: number,
    data: {
      title?: string
      description?: string
      file_path?: string
      file_size?: string
      file_type?: string
      category?: string
      is_published?: boolean
    },
  ): Promise<UserGuide | null> {
    // Check if user guide exists
    const existingGuide = await this.getUserGuideById(id)
    if (!existingGuide) return null

    // Build the update query dynamically
    const updates: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (data.title !== undefined) {
      updates.push(`title = $${paramCount++}`)
      values.push(data.title)
    }

    if (data.description !== undefined) {
      updates.push(`description = $${paramCount++}`)
      values.push(data.description)
    }

    if (data.file_path !== undefined) {
      updates.push(`file_path = $${paramCount++}`)
      values.push(data.file_path)
    }

    if (data.file_size !== undefined) {
      updates.push(`file_size = $${paramCount++}`)
      values.push(data.file_size)
    }

    if (data.file_type !== undefined) {
      updates.push(`file_type = $${paramCount++}`)
      values.push(data.file_type)
    }

    if (data.category !== undefined) {
      updates.push(`category = $${paramCount++}`)
      values.push(data.category)
    }

    if (data.is_published !== undefined) {
      updates.push(`is_published = $${paramCount++}`)
      values.push(data.is_published)
    }

    if (updates.length === 0) return existingGuide

    updates.push(`updated_at = CURRENT_TIMESTAMP`)

    // Add the ID as the last parameter
    values.push(id)

    const updateQuery = `
      UPDATE user_guides 
      SET ${updates.join(", ")} 
      WHERE id = $${paramCount} 
      RETURNING *
    `

    const result = await sql(updateQuery, values)
    return result[0]
  }

  async deleteUserGuide(id: number): Promise<boolean> {
    const existingGuide = await this.getUserGuideById(id)
    if (!existingGuide) return false

    await sql("DELETE FROM user_guides WHERE id = $1", [id])
    return true
  }

  // Support Ticket Methods
  async getAllSupportTickets(status?: string, search?: string): Promise<SupportTicket[]> {
    let query = "SELECT * FROM support_tickets"
    const params: any[] = []
    let paramCount = 1

    if (status) {
      query += ` WHERE status = $${paramCount++}`
      params.push(status)
    }

    if (search) {
      const searchParam = `%${search}%`
      if (params.length > 0) {
        query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR subject ILIKE $${paramCount} OR message ILIKE $${paramCount})`
        params.push(searchParam)
      } else {
        query += ` WHERE (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR subject ILIKE $${paramCount} OR message ILIKE $${paramCount})`
        params.push(searchParam)
      }
    }

    query += " ORDER BY created_at DESC"

    return await sql(query, params)
  }

  async getSupportTicketById(id: number): Promise<SupportTicket | null> {
    const result = await sql("SELECT * FROM support_tickets WHERE id = $1", [id])
    return result.length > 0 ? result[0] : null
  }

  async createSupportTicket(data: {
    name: string
    email: string
    subject: string
    message: string
  }): Promise<SupportTicket> {
    const { name, email, subject, message } = data

    const result = await sql(
      `INSERT INTO support_tickets (name, email, subject, message) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [name, email, subject, message],
    )

    return result[0]
  }

  async updateSupportTicket(
    id: number,
    data: {
      status?: string
      assigned_to?: string | null
    },
  ): Promise<SupportTicket | null> {
    // Check if ticket exists
    const existingTicket = await this.getSupportTicketById(id)
    if (!existingTicket) return null

    // Build the update query dynamically
    const updates: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (data.status !== undefined) {
      updates.push(`status = $${paramCount++}`)
      values.push(data.status)

      // If status is resolved, set resolved_at timestamp
      if (data.status === "resolved" && existingTicket.status !== "resolved") {
        updates.push(`resolved_at = CURRENT_TIMESTAMP`)
      }
    }

    if (data.assigned_to !== undefined) {
      updates.push(`assigned_to = $${paramCount++}`)
      values.push(data.assigned_to)
    }

    if (updates.length === 0) return existingTicket

    updates.push(`updated_at = CURRENT_TIMESTAMP`)

    // Add the ID as the last parameter
    values.push(id)

    const updateQuery = `
      UPDATE support_tickets 
      SET ${updates.join(", ")} 
      WHERE id = $${paramCount} 
      RETURNING *
    `

    const result = await sql(updateQuery, values)
    return result[0]
  }

  async deleteSupportTicket(id: number): Promise<boolean> {
    const existingTicket = await this.getSupportTicketById(id)
    if (!existingTicket) return false

    await sql("DELETE FROM support_tickets WHERE id = $1", [id])
    return true
  }
}

// Export a singleton instance
export const helpService = new HelpService()
