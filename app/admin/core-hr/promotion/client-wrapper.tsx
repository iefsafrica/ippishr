"use client"

import { useState, useEffect } from "react"
import { PromotionContent } from "./promotion-content"
import { useToast } from "@/hooks/use-toast"
import type { Promotion } from "@/app/admin/services/promotion-service"

export default function ClientWrapper() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  // Fetch promotions on component mount
  useEffect(() => {
    fetchPromotions()
  }, [])

  const fetchPromotions = async (searchParams?: any) => {
    setIsLoading(true)
    try {
      // Build query string from search params
      let queryString = ""
      if (searchParams) {
        const params = new URLSearchParams()

        if (searchParams.employee) params.append("search", searchParams.employee)
        if (searchParams.company) params.append("company", searchParams.company)
        if (searchParams.dateFrom) params.append("dateFrom", searchParams.dateFrom)
        if (searchParams.dateTo) params.append("dateTo", searchParams.dateTo)

        queryString = `?${params.toString()}`
      }

      const response = await fetch(`/api/admin/promotions${queryString}`)

      if (!response.ok) {
        throw new Error("Failed to fetch promotions")
      }

      const data = await response.json()
      setPromotions(data)
    } catch (error) {
      console.error("Error fetching promotions:", error)
      toast({
        title: "Error",
        description: "Failed to load promotions. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Function to add a new promotion
  const handleAddPromotion = async (newPromotion: Omit<Promotion, "id">) => {
    try {
      const response = await fetch("/api/admin/promotions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newPromotion),
      })

      if (!response.ok) {
        throw new Error("Failed to add promotion")
      }

      const addedPromotion = await response.json()
      setPromotions([addedPromotion, ...promotions])

      toast({
        title: "Promotion Added",
        description: `${newPromotion.employee} has been promoted to ${newPromotion.promotionTitle}`,
        variant: "success",
      })

      return addedPromotion
    } catch (error) {
      console.error("Error adding promotion:", error)
      toast({
        title: "Error",
        description: "Failed to add promotion. Please try again.",
        variant: "destructive",
      })
      throw error
    }
  }

  // Function to delete a promotion
  const handleDeletePromotion = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/promotions/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete promotion")
      }

      setPromotions(promotions.filter((promotion) => promotion.id !== id))

      toast({
        title: "Promotion Deleted",
        description: "The promotion record has been deleted successfully",
        variant: "success",
      })
    } catch (error) {
      console.error("Error deleting promotion:", error)
      toast({
        title: "Error",
        description: "Failed to delete promotion. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Function to handle search
  const handleSearch = (searchParams: any) => {
    fetchPromotions(searchParams)
  }

  return (
    <PromotionContent
      promotions={promotions}
      isLoading={isLoading}
      onAddPromotion={handleAddPromotion}
      onDeletePromotion={handleDeletePromotion}
      onSearch={handleSearch}
    />
  )
}
