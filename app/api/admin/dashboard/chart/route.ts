import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    // Get monthly registrations for the past year
    const registrationsResult = await db.execute(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as count
      FROM registrations
      WHERE created_at >= NOW() - INTERVAL '1 year'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month
    `)

    // Get monthly verifications for the past year
    const verificationsResult = await db.execute(`
      SELECT 
        DATE_TRUNC('month', verification_date) as month,
        COUNT(*) as count
      FROM verification_data
      WHERE verification_date >= NOW() - INTERVAL '1 year'
      GROUP BY DATE_TRUNC('month', verification_date)
      ORDER BY month
    `)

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
    console.error("Dashboard chart error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch chart data",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
