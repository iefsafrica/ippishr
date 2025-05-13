"use client"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Download, FileText, Printer } from "lucide-react"

interface DataExportMenuProps {
  onExportPDF: () => void
  onExportCSV: () => void
  onPrint: () => void
  title?: string
}

export function DataExportMenu({ onExportPDF, onExportCSV, onPrint, title = "Data" }: DataExportMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-1">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onExportPDF} className="cursor-pointer">
          <FileText className="h-4 w-4 mr-2" />
          Export as PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onExportCSV} className="cursor-pointer">
          <FileText className="h-4 w-4 mr-2" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onPrint} className="cursor-pointer">
          <Printer className="h-4 w-4 mr-2" />
          Print {title}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
