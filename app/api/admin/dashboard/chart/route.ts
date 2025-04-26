import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Get monthly registrations for the past year
    const registrationsQuery = `
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as count
      FROM registrations
      WHERE created_at >= NOW() - INTERVAL '1 year'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month
    `

    // Get monthly verifications for the past year
    const verificationsQuery = `
      SELECT 
        DATE_TRUNC('month', verification_date) as month,
        COUNT(*) as count
      FROM document_uploads
      WHERE verification_status = 'verified'
        AND verification_date >= NOW() - INTERVAL '1 year'
      GROUP BY DATE_TRUNC('month', verification_date)
      ORDER BY month
    `

    // Execute queries
    const [registrationsResult, verificationsResult] = await Promise.all([
      sql.query(registrationsQuery),
      sql.query(verificationsQuery),
    ])

    // Format the data for the chart
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const currentDate = new Date()
    const labels = []
    const registrationsData = []
    const verificationsData = []

    // Generate data for the past 12 months
    for (let i = 11; i >= 0; i--) {
      const d = new Date(currentDate)
      d.setMonth(currentDate.getMonth() - i)
      const monthLabel = months[d.getMonth()]
      labels.push(monthLabel)

      // Find matching registration data
      const registrationMonth = registrationsResult.rows.find((row) => {
        const rowDate = new Date(row.month)
        return rowDate.getMonth() === d.getMonth() && rowDate.getFullYear() === d.getFullYear()
      })

      // Find matching verification data
      const verificationMonth = verificationsResult.rows.find((row) => {
        const rowDate = new Date(row.month)
        return rowDate.getMonth() === d.getMonth() && rowDate.getFullYear() === d.getFullYear()
      })

      registrationsData.push(registrationMonth ? Number.parseInt(registrationMonth.count) : 0)
      verificationsData.push(verificationMonth ? Number.parseInt(verificationMonth.count) : 0)
    }

    return NextResponse.json({
      success: true,
      data: {
        labels,
        datasets: [
          {
            label: "New Registrations",
            data: registrationsData,
          },
          {
            label: "Verifications",
            data: verificationsData,
          },
        ],
      },
    })
  } catch (error) {
    console.error("Error fetching chart data:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch chart data",
      },
      { status: 500 },
    )
  }
}
