import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { z } from "zod"

const sql = neon(process.env.DATABASE_URL!)

// Schema for user guide validation
const guideSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  file_path: z.string().min(1, "File path is required"),
  file_size: z.string().min(1, "File size is required"),
  file_type: z.string().min(1, "File type is required"),
  category: z.string().optional().default("general"),
  is_published: z.boolean().optional().default(true),
})

// GET all user guides
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const category = url.searchParams.get("category")
    const search = url.searchParams.get("search")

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

    const guides = await sql(query, params)

    return NextResponse.json({ guides }, { status: 200 })
  } catch (error) {
    console.error("Error fetching user guides:", error)
    return NextResponse.json({ error: "Failed to fetch user guides" }, { status: 500 })
  }
}

// POST a new user guide
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Validate the request body
    const validatedData = guideSchema.parse(body)

    const { title, description, file_path, file_size, file_type, category, is_published } = validatedData

    const result = await sql(
      `INSERT INTO user_guides (title, description, file_path, file_size, file_type, category, is_published) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [title, description, file_path, file_size, file_type, category, is_published],
    )

    return NextResponse.json({ guide: result[0] }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 })
    }

    console.error("Error creating user guide:", error)
    return NextResponse.json({ error: "Failed to create user guide" }, { status: 500 })
  }
}
