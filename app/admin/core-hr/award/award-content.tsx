"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Award } from "@/app/admin/services/award-service"
import { Skeleton } from "@/components/ui/skeleton"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Download, FileText, Printer, Search, Trash2, Eye } from "lucide-react"
import { Pagination } from "@/app/admin/components/pagination"
import AddAwardDialog from "./add-award-dialog"
import AwardDetailsDialog from "./award-details-dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"

interface AwardContentProps {
  awards: Award[]
  loading: boolean
  error: string | null
  totalAwards: number
  currentPage: number
  totalPages: number
  searchQuery: string
  company: string
  department: string
  startDate: string | null
  endDate: string | null
  onSearch: (query: string) => void
  onCompanyFilter: (company: string) => void
  onDepartmentFilter: (department: string) => void
  onDateRangeFilter: (start: string | null, end: string | null) => void
  onPageChange: (page: number) => void
  onAwardCreated: () => void
  onAwardDeleted: (awardId: number) => void
}

export default function AwardContent({
  awards,
  loading,
  error,
  totalAwards,
  currentPage,
  totalPages,
  searchQuery,
  company,
  department,
  startDate,
  endDate,
  onSearch,
  onCompanyFilter,
  onDepartmentFilter,
  onDateRangeFilter,
  onPageChange,
  onAwardCreated,
  onAwardDeleted,
}: AwardContentProps) {
  const { toast } = useToast()
  const [selectedAward, setSelectedAward] = useState<Award | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const handleViewAward = (award: Award) => {
    setSelectedAward(award)
    setIsDetailsOpen(true)
  }

  const handleDeleteAward = async (awardId: number) => {
    try {
      const response = await fetch(`/api/admin/awards/${awardId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete award")
      }

      toast({
        title: "Award deleted",
        description: "The award has been successfully deleted.",
      })

      onAwardDeleted(awardId)
    } catch (error) {
      console.error("Error deleting award:", error)
      toast({
        title: "Error",
        description: "Failed to delete the award. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleExportPDF = () => {
    const queryParams = new URLSearchParams()
    if (searchQuery) queryParams.set("search", searchQuery)
    if (company) queryParams.set("company", company)
    if (department) queryParams.set("department", department)
    if (startDate) queryParams.set("startDate", startDate)
    if (endDate) queryParams.set("endDate", endDate)
    queryParams.set("format", "pdf")

    window.open(`/api/admin/awards/export?${queryParams.toString()}`, "_blank")
  }

  const handleExportExcel = () => {
    const queryParams = new URLSearchParams()
    if (searchQuery) queryParams.set("search", searchQuery)
    if (company) queryParams.set("company", company)
    if (department) queryParams.set("department", department)
    if (startDate) queryParams.set("startDate", startDate)
    if (endDate) queryParams.set("endDate", endDate)
    queryParams.set("format", "excel")

    window.open(`/api/admin/awards/export?${queryParams.toString()}`, "_blank")
  }

  const handlePrint = () => {
    window.print()
  }

  const renderSkeletonRows = () => {
    return Array(5)
      .fill(0)
      .map((_, index) => (
        <TableRow key={`skeleton-${index}`}>
          <TableCell>
            <Skeleton className="h-4 w-32" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-32" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-8 w-24" />
          </TableCell>
        </TableRow>
      ))
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle>Employee Awards</CardTitle>
          <div className="flex flex-wrap gap-2">
            <AddAwardDialog onAwardCreated={onAwardCreated} />
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExportPDF}>
                <FileText className="h-4 w-4 mr-2" />
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportExcel}>
                <Download className="h-4 w-4 mr-2" />
                Excel
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="search"
                  placeholder="Search awards..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => onSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="w-40">
                <Select value={company} onValueChange={onCompanyFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Companies</SelectItem>
                    <SelectItem value="IPPIS">IPPIS</SelectItem>
                    <SelectItem value="Ministry of Finance">Ministry of Finance</SelectItem>
                    <SelectItem value="Ministry of Education">Ministry of Education</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-40">
                <Select value={department} onValueChange={onDepartmentFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="IT">IT</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Operations">Operations</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-40">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate && endDate ? (
                        <span>
                          {format(new Date(startDate), "PP")} - {format(new Date(endDate), "PP")}
                        </span>
                      ) : (
                        <span>Date Range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="range"
                      selected={{
                        from: startDate ? new Date(startDate) : undefined,
                        to: endDate ? new Date(endDate) : undefined,
                      }}
                      onSelect={(range) => {
                        onDateRangeFilter(
                          range?.from ? format(range.from, "yyyy-MM-dd") : null,
                          range?.to ? format(range.to, "yyyy-MM-dd") : null,
                        )
                      }}
                    />
                    <div className="p-2 border-t border-border">
                      <Button variant="ghost" size="sm" onClick={() => onDateRangeFilter(null, null)}>
                        Clear
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-600 p-4 rounded-md mb-4">{error}</div>}

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Award Name</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Award Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  renderSkeletonRows()
                ) : awards.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No awards found. Create your first award by clicking the "Add Award" button.
                    </TableCell>
                  </TableRow>
                ) : (
                  awards.map((award) => (
                    <TableRow key={award.id}>
                      <TableCell className="font-medium">{award.award_name}</TableCell>
                      <TableCell>{award.employee_name}</TableCell>
                      <TableCell>{award.company}</TableCell>
                      <TableCell>{award.department}</TableCell>
                      <TableCell>{format(new Date(award.award_date), "PP")}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleViewAward(award)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Award</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this award? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteAward(award.id)}
                                  className="bg-red-500 hover:bg-red-600"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {!loading && totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
            </div>
          )}
        </CardContent>
      </Card>

      {selectedAward && (
        <AwardDetailsDialog award={selectedAward} open={isDetailsOpen} onOpenChange={setIsDetailsOpen} />
      )}
    </div>
  )
}
