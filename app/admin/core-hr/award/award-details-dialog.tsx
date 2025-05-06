"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { format } from "date-fns"
import type { Award } from "@/app/admin/services/award-service"

interface AwardDetailsDialogProps {
  award: Award
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function AwardDetailsDialog({ award, open, onOpenChange }: AwardDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Award Details</DialogTitle>
          <DialogDescription>View the details of this employee award.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Award ID</h3>
              <p className="mt-1">{award.award_id}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Award Name</h3>
              <p className="mt-1">{award.award_name}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Employee ID</h3>
              <p className="mt-1">{award.employee_id}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Employee Name</h3>
              <p className="mt-1">{award.employee_name}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Company</h3>
              <p className="mt-1">{award.company}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Department</h3>
              <p className="mt-1">{award.department}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Award Date</h3>
              <p className="mt-1">{format(new Date(award.award_date), "PPP")}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Created At</h3>
              <p className="mt-1">{format(new Date(award.created_at), "PPP")}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Gift</h3>
              <p className="mt-1">{award.gift || "N/A"}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Cash Prize</h3>
              <p className="mt-1">
                {award.cash_price
                  ? `$${award.cash_price.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                  : "N/A"}
              </p>
            </div>
          </div>

          {award.description && (
            <div>
              <h3 className="text-sm font-medium text-gray-500">Description</h3>
              <p className="mt-1">{award.description}</p>
            </div>
          )}

          {award.created_by && (
            <div>
              <h3 className="text-sm font-medium text-gray-500">Created By</h3>
              <p className="mt-1">{award.created_by}</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
