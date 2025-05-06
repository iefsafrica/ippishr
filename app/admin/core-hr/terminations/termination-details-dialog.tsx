"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import type { Termination } from "@/app/admin/services/termination-service"
import { format } from "date-fns"
import { AlertTriangle } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface TerminationDetailsDialogProps {
  termination: Termination | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onTerminationDeleted: () => void
}

export default function TerminationDetailsDialog({
  termination,
  open,
  onOpenChange,
  onTerminationDeleted,
}: TerminationDetailsDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const { toast } = useToast()

  const handleDelete = async () => {
    if (!termination) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/terminations/${termination.id}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Success",
          description: "Termination record deleted successfully",
        })
        onOpenChange(false)
        onTerminationDeleted()
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to delete termination record",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deleting termination:", error)
      toast({
        title: "Error",
        description: "Failed to delete termination record",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
      setShowDeleteConfirm(false)
    }
  }

  if (!termination) return null

  // Format dates for display
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "PPP")
    } catch (error) {
      return dateString
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Termination Details</DialogTitle>
            <DialogDescription>Details of the employee termination record.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-3 items-start gap-4">
              <span className="font-medium">Employee ID:</span>
              <span className="col-span-2">{termination.employee_id}</span>
            </div>
            <div className="grid grid-cols-3 items-start gap-4">
              <span className="font-medium">Company:</span>
              <span className="col-span-2">{termination.company}</span>
            </div>
            <div className="grid grid-cols-3 items-start gap-4">
              <span className="font-medium">Notice Date:</span>
              <span className="col-span-2">{formatDate(termination.notice_date)}</span>
            </div>
            <div className="grid grid-cols-3 items-start gap-4">
              <span className="font-medium">Termination Date:</span>
              <span className="col-span-2">{formatDate(termination.termination_date)}</span>
            </div>
            <div className="grid grid-cols-3 items-start gap-4">
              <span className="font-medium">Reason:</span>
              <span className="col-span-2">{termination.reason || "N/A"}</span>
            </div>
            <div className="grid grid-cols-3 items-start gap-4">
              <span className="font-medium">Created At:</span>
              <span className="col-span-2">{formatDate(termination.created_at)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)} disabled={isLoading}>
              {isLoading ? "Deleting..." : "Delete"}
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
              Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this termination record? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
