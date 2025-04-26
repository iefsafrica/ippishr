import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { z } from "zod"

const sql = neon(process.env.DATABASE_URL!)

// Schema for FAQ validation
const faqSchema = z.object({
  question: z.string().min(5, "Question must be at least 5 characters"),
  answer: z.string().min(10, "Answer must be at least 10 characters"),
  category: z.string().optional().default("general"),
  is_published: z.boolean().optional().default(true),
})

// GET all FAQs
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const category = url.searchParams.get("category")
    const search = url.searchParams.get("search")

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

    const faqs = await sql(query, params)

    return NextResponse.json({ faqs }, { status: 200 })
  } catch (error) {
    console.error("Error fetching FAQs:", error)
    return NextResponse.json({ error: "Failed to fetch FAQs" }, { status: 500 })
  }
}

// POST a new FAQ
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Validate the request body
    const validatedData = faqSchema.parse(body)

    const { question, answer, category, is_published } = validatedData

    const result = await sql(
      `INSERT INTO faqs (question, answer, category, is_published) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [question, answer, category, is_published],
    )

    return NextResponse.json({ faq: result[0] }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 })
    }

    console.error("Error creating FAQ:", error)
    return NextResponse.json({ error: "Failed to create FAQ" }, { status: 500 })
  }
}
