"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Award } from "@/app/admin/services/award-service"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Printer } from "lucide-react"

interface AwardDetailsDialogProps {
  award: Award
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function AwardDetailsDialog({ award, open, onOpenChange }: AwardDetailsDialogProps) {
  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Award Details</DialogTitle>
          <DialogDescription>Detailed information about the award.</DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">{award.awardName}</h3>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Employee</p>
              <p className="font-medium">{award.employee}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Employee ID</p>
              <p className="font-medium">{award.employeeId}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Company</p>
              <p className="font-medium">{award.company}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Department</p>
              <p className="font-medium">{award.department}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Award Date</p>
              <p className="font-medium">{format(new Date(award.awardDate), "PPP")}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Created At</p>
              <p className="font-medium">{format(new Date(award.createdAt), "PPP")}</p>
            </div>
          </div>

          {award.description && (
            <div>
              <p className="text-sm text-gray-500">Description</p>
              <p className="mt-1">{award.description}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {award.giftItem && (
              <div>
                <p className="text-sm text-gray-500">Gift Item</p>
                <p className="font-medium">{award.giftItem}</p>
              </div>
            )}

            {award.cashPrice && (
              <div>
                <p className="text-sm text-gray-500">Cash Prize</p>
                <p className="font-medium">{award.cashPrice}</p>
              </div>
            )}
          </div>

          {award.createdBy && (
            <div>
              <p className="text-sm text-gray-500">Created By</p>
              <p className="font-medium">{award.createdBy}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
