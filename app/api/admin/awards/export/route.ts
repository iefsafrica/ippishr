import { type NextRequest, NextResponse } from "next/server"
import { AwardService } from "@/app/admin/services/award-service"
import { format } from "date-fns"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search") || ""
    const company = searchParams.get("company") || ""
    const department = searchParams.get("department") || ""
    const startDate = searchParams.get("startDate") || ""
    const endDate = searchParams.get("endDate") || ""
    const exportFormat = searchParams.get("format") || "csv"

    const awardService = new AwardService()
    const { awards } = await awardService.getAwards(
      1, // page
      1000, // limit - high number to get all records
      search,
      company,
      department,
      startDate,
      endDate,
    )

    if (exportFormat === "pdf") {
      // In a real implementation, this would generate a PDF
      // For now, we'll just return a JSON response
      return NextResponse.json({
        message: "PDF export is not implemented in this demo",
        awards,
      })
    } else {
      // Generate CSV
      const headers = [
        "Award Name",
        "Employee",
        "Company",
        "Department",
        "Award Date",
        "Gift",
        "Cash Price",
        "Description",
      ]

      const rows = awards.map((award) => [
        award.award_name,
        award.employee_name,
        award.company,
        award.department,
        format(new Date(award.award_date), "yyyy-MM-dd"),
        award.gift || "",
        award.cash_price?.toString() || "",
        award.description || "",
      ])

      const csv = [
        headers.join(","),
        ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
      ].join("\n")

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="awards-export-${format(new Date(), "yyyy-MM-dd")}.csv"`,
        },
      })
    }
  } catch (error) {
    console.error("Error in GET /api/admin/awards/export:", error)
    return NextResponse.json({ error: "Failed to export awards" }, { status: 500 })
  }
}
