"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import type { Termination } from "@/app/admin/services/termination-service"
import AddTerminationDialog from "./add-termination-dialog"
import TerminationDetailsDialog from "./termination-details-dialog"
import SetupTerminationsTableButton from "./setup-terminations-table-button"
import { format } from "date-fns"
import { Search, FileText, FileSpreadsheet, Printer, Eye } from "lucide-react"
import { jsPDF } from "jspdf"
import "jspdf-autotable"
import * as XLSX from "xlsx"

export default function TerminationsContent() {
  const [terminations, setTerminations] = useState<Termination[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTerminationId, setSelectedTerminationId] = useState<number | null>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchTerminations()
  }, [])

  const fetchTerminations = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/terminations")
      const result = await response.json()

      if (result.success) {
        setTerminations(result.data)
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

  const handleSearch = async () => {
    setIsLoading(true)
    try {
      const url = searchQuery
        ? `/api/admin/terminations?query=${encodeURIComponent(searchQuery)}`
        : "/api/admin/terminations"

      const response = await fetch(url)
      const result = await response.json()

      if (result.success) {
        setTerminations(result.data)
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to search terminations",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error searching terminations:", error)
      toast({
        title: "Error",
        description: "Failed to search terminations",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewDetails = (id: number) => {
    setSelectedTerminationId(id)
    setDetailsDialogOpen(true)
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd/MM/yyyy")
    } catch (error) {
      return dateString
    }
  }

  const exportToPDF = () => {
    const doc = new jsPDF()

    // Add title
    doc.setFontSize(18)
    doc.text("Terminations Report", 14, 22)

    // Add date
    doc.setFontSize(11)
    doc.text(`Generated on: ${format(new Date(), "PPP")}`, 14, 30)

    // Define the columns
    const tableColumn = ["Employee ID", "Company", "Notice Date", "Termination Date"]

    // Define the rows
    const tableRows = terminations.map((termination) => [
      termination.employee_id,
      termination.company,
      formatDate(termination.notice_date),
      formatDate(termination.termination_date),
    ])

    // @ts-ignore - jspdf-autotable types are not properly recognized
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: "grid",
      styles: {
        fontSize: 10,
        cellPadding: 3,
        lineColor: [0, 0, 0],
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold",
      },
    })

    doc.save("terminations-report.pdf")
  }

  const exportToExcel = () => {
    // Prepare the data
    const data = terminations.map((termination) => ({
      "Employee ID": termination.employee_id,
      Company: termination.company,
      "Notice Date": formatDate(termination.notice_date),
      "Termination Date": formatDate(termination.termination_date),
      Reason: termination.reason,
    }))

    // Create a worksheet
    const worksheet = XLSX.utils.json_to_sheet(data)

    // Create a workbook
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Terminations")

    // Generate Excel file
    XLSX.writeFile(workbook, "terminations-report.xlsx")
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Employee Terminations</h1>
        <SetupTerminationsTableButton />
      </div>

      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2 w-full max-w-sm">
          <Input
            placeholder="Search by employee ID or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button variant="outline" onClick={handleSearch}>
            <Search className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={exportToPDF}>
            <FileText className="h-4 w-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" size="sm" onClick={exportToExcel}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Excel
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <AddTerminationDialog onTerminationAdded={fetchTerminations} />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee ID</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Notice Date</TableHead>
              <TableHead>Termination Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  Loading...
                </TableCell>
              </TableRow>
            ) : terminations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  No termination records found
                </TableCell>
              </TableRow>
            ) : (
              terminations.map((termination) => (
                <TableRow key={termination.id}>
                  <TableCell>{termination.employee_id}</TableCell>
                  <TableCell>{termination.company}</TableCell>
                  <TableCell>{formatDate(termination.notice_date)}</TableCell>
                  <TableCell>{formatDate(termination.termination_date)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleViewDetails(termination.id)}>
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TerminationDetailsDialog
        terminationId={selectedTerminationId}
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
        onTerminationDeleted={fetchTerminations}
      />
    </div>
  )
}
