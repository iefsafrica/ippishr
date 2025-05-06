"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import type { Termination } from "@/app/admin/services/termination-service"
import AddTerminationDialog from "./add-termination-dialog"
import TerminationDetailsDialog from "./termination-details-dialog"
import SetupTerminationsTableButton from "./setup-terminations-table-button"
import { Search, FileText, Printer, Download } from "lucide-react"
import { format } from "date-fns"
import * as XLSX from "xlsx"
import jsPDF from "jspdf"
import "jspdf-autotable"

export default function TerminationsContent() {
  const [terminations, setTerminations] = useState<Termination[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTermination, setSelectedTermination] = useState<Termination | null>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const tableRef = useRef<HTMLTableElement>(null)
  const { toast } = useToast()

  const fetchTerminations = async (query = "") => {
    setIsLoading(true)
    try {
      const url = query ? `/api/admin/terminations?query=${encodeURIComponent(query)}` : "/api/admin/terminations"
      const response = await fetch(url)
      const result = await response.json()

      if (result.success) {
        setTerminations(result.data || [])
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to fetch terminations",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching terminations:", error)
      toast({
        title: "Error",
        description: "Failed to fetch terminations",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTerminations()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchTerminations(searchQuery)
  }

  const handleViewDetails = (termination: Termination) => {
    setSelectedTermination(termination)
    setDetailsDialogOpen(true)
  }

  const handleTerminationAdded = () => {
    fetchTerminations(searchQuery)
  }

  const handleTerminationDeleted = () => {
    fetchTerminations(searchQuery)
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "PP")
    } catch (error) {
      return dateString
    }
  }

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      terminations.map((t) => ({
        "Employee ID": t.employee_id,
        Company: t.company,
        "Notice Date": formatDate(t.notice_date),
        "Termination Date": formatDate(t.termination_date),
        Reason: t.reason || "N/A",
        "Created At": formatDate(t.created_at),
      })),
    )

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Terminations")
    XLSX.writeFile(workbook, "terminations.xlsx")
  }

  const exportToPDF = () => {
    const doc = new jsPDF()

    // Add title
    doc.setFontSize(18)
    doc.text("Employee Terminations Report", 14, 22)

    // Add date
    doc.setFontSize(11)
    doc.text(`Generated on: ${format(new Date(), "PPP")}`, 14, 30)

    // @ts-ignore - jspdf-autotable types
    doc.autoTable({
      head: [["Employee ID", "Company", "Notice Date", "Termination Date", "Reason"]],
      body: terminations.map((t) => [
        t.employee_id,
        t.company,
        formatDate(t.notice_date),
        formatDate(t.termination_date),
        t.reason || "N/A",
      ]),
      startY: 35,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    })

    doc.save("terminations.pdf")
  }

  const handlePrint = () => {
    const printContent = document.getElementById("terminations-table")
    const windowUrl = "about:blank"
    const uniqueName = new Date().getTime()
    const windowName = `Print_${uniqueName}`
    const printWindow = window.open(windowUrl, windowName, "height=600,width=800")

    if (!printWindow || !printContent) return

    const printDocument = printWindow.document
    printDocument.write("<html><head><title>Employee Terminations</title>")
    printDocument.write("<style>")
    printDocument.write(`
      body { font-family: Arial, sans-serif; margin: 20px; }
      h1 { color: #333; }
      table { border-collapse: collapse; width: 100%; margin-top: 20px; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background-color: #f2f2f2; }
      .print-header { display: flex; justify-content: space-between; align-items: center; }
      .print-date { font-size: 14px; color: #666; }
    `)
    printDocument.write("</style></head><body>")
    printDocument.write('<div class="print-header">')
    printDocument.write("<h1>Employee Terminations</h1>")
    printDocument.write(`<div class="print-date">Generated on: ${format(new Date(), "PPP")}</div>`)
    printDocument.write("</div>")
    printDocument.write('<table border="1">')
    printDocument.write(
      "<thead><tr><th>Employee ID</th><th>Company</th><th>Notice Date</th><th>Termination Date</th><th>Reason</th></tr></thead>",
    )
    printDocument.write("<tbody>")

    terminations.forEach((t) => {
      printDocument.write("<tr>")
      printDocument.write(`<td>${t.employee_id}</td>`)
      printDocument.write(`<td>${t.company}</td>`)
      printDocument.write(`<td>${formatDate(t.notice_date)}</td>`)
      printDocument.write(`<td>${formatDate(t.termination_date)}</td>`)
      printDocument.write(`<td>${t.reason || "N/A"}</td>`)
      printDocument.write("</tr>")
    })

    printDocument.write("</tbody></table>")
    printDocument.write("</body></html>")
    printDocument.close()

    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 500)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Employee Terminations</h1>
        <div className="flex items-center gap-2">
          <SetupTerminationsTableButton />
          <AddTerminationDialog onTerminationAdded={handleTerminationAdded} />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <form onSubmit={handleSearch} className="flex w-full sm:w-auto gap-2">
            <Input
              placeholder="Search by employee ID or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-80"
            />
            <Button type="submit" variant="outline" size="icon">
              <Search className="h-4 w-4" />
            </Button>
          </form>

          <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="outline" size="sm" onClick={exportToPDF}>
              <FileText className="h-4 w-4 mr-2" />
              PDF
            </Button>
            <Button variant="outline" size="sm" onClick={exportToExcel}>
              <Download className="h-4 w-4 mr-2" />
              Excel
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full" ref={tableRef} id="terminations-table">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-2 text-left">Employee ID</th>
                <th className="px-4 py-2 text-left">Company</th>
                <th className="px-4 py-2 text-left">Notice Date</th>
                <th className="px-4 py-2 text-left">Termination Date</th>
                <th className="px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center">
                    Loading...
                  </td>
                </tr>
              ) : terminations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center">
                    No termination records found.
                  </td>
                </tr>
              ) : (
                terminations.map((termination) => (
                  <tr key={termination.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-2">{termination.employee_id}</td>
                    <td className="px-4 py-2">{termination.company}</td>
                    <td className="px-4 py-2">{formatDate(termination.notice_date)}</td>
                    <td className="px-4 py-2">{formatDate(termination.termination_date)}</td>
                    <td className="px-4 py-2">
                      <Button variant="ghost" size="sm" onClick={() => handleViewDetails(termination)}>
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TerminationDetailsDialog
        termination={selectedTermination}
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
        onTerminationDeleted={handleTerminationDeleted}
      />
    </div>
  )
}
