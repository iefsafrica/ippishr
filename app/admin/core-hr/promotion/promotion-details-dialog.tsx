"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Promotion } from "@/app/admin/services/promotion-service"
import { Skeleton } from "@/components/ui/skeleton"
import { useState, useEffect } from "react"

interface PromotionDetailsDialogProps {
  isOpen: boolean
  onClose: () => void
  promotion: Promotion | null
}

export function PromotionDetailsDialog({ isOpen, onClose, promotion }: PromotionDetailsDialogProps) {
  const [fullPromotion, setFullPromotion] = useState<Promotion | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen && promotion) {
      setIsLoading(true)

      // Fetch full promotion details
      fetch(`/api/admin/promotions/${promotion.id}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error("Failed to fetch promotion details")
          }
          return response.json()
        })
        .then((data) => {
          setFullPromotion(data)
        })
        .catch((error) => {
          console.error("Error fetching promotion details:", error)
        })
        .finally(() => {
          setIsLoading(false)
        })
    } else {
      setFullPromotion(null)
    }
  }, [isOpen, promotion])

  if (!promotion) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Promotion Details</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : (
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Employee</h3>
                <p className="mt-1">{fullPromotion?.employee || promotion.employee}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Employee ID</h3>
                <p className="mt-1">{fullPromotion?.employeeId || promotion.employeeId}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Company/Department</h3>
              <p className="mt-1">{fullPromotion?.company || promotion.company}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Previous Position</h3>
                <p className="mt-1">{fullPromotion?.previousPosition || promotion.previousPosition}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">New Position</h3>
                <p className="mt-1">{fullPromotion?.promotionTitle || promotion.promotionTitle}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Promotion Date</h3>
              <p className="mt-1">
                {fullPromotion?.date
                  ? new Date(fullPromotion.date).toLocaleDateString()
                  : new Date(promotion.date).toLocaleDateString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Details/Reason</h3>
              <p className="mt-1">{fullPromotion?.details || promotion.details || "No details provided"}</p>
            </div>

            {fullPromotion?.approvedBy && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Approved By</h3>
                  <p className="mt-1">{fullPromotion.approvedBy}</p>
                </div>
                {fullPromotion.approvedDate && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Approval Date</h3>
                    <p className="mt-1">{new Date(fullPromotion.approvedDate).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
            )}

            {fullPromotion?.createdAt && (
              <div className="text-xs text-gray-500 mt-4">
                Created: {new Date(fullPromotion.createdAt).toLocaleString()}
                {fullPromotion.updatedAt && fullPromotion.updatedAt !== fullPromotion.createdAt && (
                  <> | Last updated: {new Date(fullPromotion.updatedAt).toLocaleString()}</>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
