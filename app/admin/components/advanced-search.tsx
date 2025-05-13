"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SlidersHorizontal } from "lucide-react"

interface SearchField {
  name: string
  label: string
  type: "text" | "select" | "date" | "number"
  options?: { value: string; label: string }[]
}

interface AdvancedSearchProps {
  onSearch: (params: Record<string, string>) => void
  fields: SearchField[]
  title?: string
}

export function AdvancedSearch({ onSearch, fields, title = "Items" }: AdvancedSearchProps) {
  const [searchParams, setSearchParams] = useState<Record<string, string>>({})
  const [isOpen, setIsOpen] = useState(false)

  const handleInputChange = (name: string, value: string) => {
    setSearchParams((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSearch = () => {
    // Filter out empty values
    const filteredParams = Object.fromEntries(
      Object.entries(searchParams).filter(([_, value]) => value !== undefined && value !== ""),
    )
    onSearch(filteredParams)
    setIsOpen(false)
  }

  const handleReset = () => {
    setSearchParams({})
    onSearch({})
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-1">
          <SlidersHorizontal className="h-4 w-4" />
          Advanced
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Advanced Search</DialogTitle>
          <DialogDescription>Use the fields below to filter {title.toLowerCase()}.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {fields.map((field) => (
            <div key={field.name} className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor={field.name} className="text-right">
                {field.label}
              </Label>
              {field.type === "select" ? (
                <Select
                  value={searchParams[field.name] || ""}
                  onValueChange={(value) => handleInputChange(field.name, value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any {field.label}</SelectItem>
                    {field.options?.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : field.type === "date" ? (
                <Input
                  id={field.name}
                  type="date"
                  value={searchParams[field.name] || ""}
                  onChange={(e) => handleInputChange(field.name, e.target.value)}
                  className="col-span-3"
                />
              ) : (
                <Input
                  id={field.name}
                  type={field.type}
                  value={searchParams[field.name] || ""}
                  onChange={(e) => handleInputChange(field.name, e.target.value)}
                  className="col-span-3"
                />
              )}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button onClick={handleSearch}>Search</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
