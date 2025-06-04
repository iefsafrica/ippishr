"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Search, Plus, Edit, Trash2, FileSpreadsheet, FileText, Printer, Filter } from "lucide-react"

const mockRegions = ["Nigeria", "Lagos", "Abuja", "Port Harcourt", "Kano", "Kaduna", "Enugu", "All Regions"]

export default function TaxTypeContent() {
  // State for tax type list and operations
  const [taxTypes, setTaxTypes] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Dialogs
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedTaxType, setSelectedTaxType] = useState(null)

  // New tax type
  const [newTaxType, setNewTaxType] = useState({
    name: "",
    rate: 0,
    description: "",
    status: "active",
    applicableRegions: ["Nigeria"],
    isCompound: false,
    isRecoverable: false,
  })

  // 🚀 Fetch tax types on mount
  useEffect(() => {
    async function fetchTaxTypes() {
      try {
        const res = await fetch('/api/tax-types')
        const data = await res.json()
        setTaxTypes(data)
      } catch (err) {
        console.error("Failed to fetch tax types", err)
      }
    }
    fetchTaxTypes()
  }, [])

  // 🚀 Add tax type (POST to backend)
  const handleAddTaxType = async () => {
    try {
      const res = await fetch('/api/tax-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTaxType),
      })

      const addedTaxType = await res.json()
      setTaxTypes(prev => [...prev, addedTaxType])
      setIsAddDialogOpen(false)
      resetNewTaxType()
    } catch (err) {
      console.error("Failed to add tax type", err)
    }
  }

  // Reset new tax type form
  const resetNewTaxType = () => {
    setNewTaxType({
      name: "",
      rate: 0,
      description: "",
      status: "active",
      applicableRegions: ["Nigeria"],
      isCompound: false,
      isRecoverable: false,
    })
  }

  // Filter tax types based on search term and status filter
  const filteredTaxTypes = taxTypes.filter((taxType) => {
    const matchesSearch =
      taxType.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      taxType.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      taxType.applicableRegions.some((region) => region.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesStatus = statusFilter === "all" || taxType.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Get status badge color
  const getStatusBadge = (status) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>
      case "inactive":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Inactive</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Tax Type Management</h1>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Tax Type
        </Button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            className="pl-10 w-full md:w-[300px]"
            placeholder="Search tax types..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-2 md:gap-4 w-full md:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="tax-types-table">
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Rate (%)</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTaxTypes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">
                      No tax types found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTaxTypes.map((taxType) => (
                    <TableRow key={taxType.id}>
                      <TableCell>{taxT
