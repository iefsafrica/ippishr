"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import AwardContent from "./award-content"
import type { Award } from "@/app/admin/services/award-service"

export default function ClientWrapper() {
  const [awards, setAwards] = useState<Award[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totalAwards, setTotalAwards] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [company, setCompany] = useState("")
  const [department, setDepartment] = useState("")
  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)

  const searchParams = useSearchParams()
  const router = useRouter()

  const fetchAwards = async () => {
    setLoading(true)
    setError(null)

    try {
      const queryParams = new URLSearchParams()

      if (searchQuery) queryParams.set("search", searchQuery)
      if (company) queryParams.set("company", company)
      if (department) queryParams.set("department", department)
      if (startDate) queryParams.set("startDate", startDate)
      if (endDate) queryParams.set("endDate", endDate)
      queryParams.set("page", currentPage.toString())
      queryParams.set("limit", "10")

      const response = await fetch(`/api/admin/awards?${queryParams.toString()}`)

      if (!response.ok) {
        throw new Error("Failed to fetch awards")
      }

      const data = await response.json()
      setAwards(data.awards)
      setTotalAwards(data.pagination.total)
      setTotalPages(data.pagination.totalPages)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      console.error("Error fetching awards:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Initialize state from URL params
    const page = searchParams.get("page")
    const search = searchParams.get("search")
    const companyParam = searchParams.get("company")
    const departmentParam = searchParams.get("department")
    const start = searchParams.get("startDate")
    const end = searchParams.get("endDate")

    if (page) setCurrentPage(Number.parseInt(page))
    if (search) setSearchQuery(search)
    if (companyParam) setCompany(companyParam)
    if (departmentParam) setDepartment(departmentParam)
    if (start) setStartDate(start)
    if (end) setEndDate(end)

    fetchAwards()
  }, [searchParams])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
    updateUrl({ search: query, page: "1" })
  }

  const handleCompanyFilter = (value: string) => {
    setCompany(value)
    setCurrentPage(1)
    updateUrl({ company: value, page: "1" })
  }

  const handleDepartmentFilter = (value: string) => {
    setDepartment(value)
    setCurrentPage(1)
    updateUrl({ department: value, page: "1" })
  }

  const handleDateRangeFilter = (start: string | null, end: string | null) => {
    setStartDate(start)
    setEndDate(end)
    setCurrentPage(1)
    updateUrl({
      startDate: start || undefined,
      endDate: end || undefined,
      page: "1",
    })
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    updateUrl({ page: page.toString() })
  }

  const updateUrl = (params: Record<string, string | undefined>) => {
    const newParams = new URLSearchParams(searchParams.toString())

    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined) {
        newParams.delete(key)
      } else {
        newParams.set(key, value)
      }
    })

    router.push(`?${newParams.toString()}`)
  }

  const handleAwardCreated = () => {
    fetchAwards()
  }

  const handleAwardDeleted = (awardId: string) => {
    setAwards(awards.filter((award) => award.awardId !== awardId))

    // If we deleted the last item on the page, go to previous page
    if (awards.length === 1 && currentPage > 1) {
      handlePageChange(currentPage - 1)
    } else {
      fetchAwards()
    }
  }

  return (
    <AwardContent
      awards={awards}
      loading={loading}
      error={error}
      totalAwards={totalAwards}
      currentPage={currentPage}
      totalPages={totalPages}
      searchQuery={searchQuery}
      company={company}
      department={department}
      startDate={startDate}
      endDate={endDate}
      onSearch={handleSearch}
      onCompanyFilter={handleCompanyFilter}
      onDepartmentFilter={handleDepartmentFilter}
      onDateRangeFilter={handleDateRangeFilter}
      onPageChange={handlePageChange}
      onAwardCreated={handleAwardCreated}
      onAwardDeleted={handleAwardDeleted}
    />
  )
}
