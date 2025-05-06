"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import type { Termination } from "@/app/admin/services/termination-service"
import { format } from "date-fns"

interface TerminationDetailsDialogProps {
  terminationId: number | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onTerminationDeleted: () => void
}

export default function TerminationDetailsDialog({
  terminationId,
  open,
  onOpenChange,
  onTerminationDeleted,
}: TerminationDetailsDialogProps) {
  const [termination, setTermination] = useState<Termination | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (open && terminationId) {
      fetchTerminationDetails()
    }
  }, [open, terminationId])

  const fetchTerminationDetails = async () => {
    if (!terminationId) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/terminations/${terminationId}`)
      const result = await response.json()

      if (result.success) {
        setTermination(result.data)
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to fetch termination details",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching termination details:", error)
      toast({
        title: "Error",
        description: "Failed to fetch termination details",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!terminationId) return

    if (!confirm("Are you sure you want to delete this termination record?")) {
      return
    }

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/admin/terminations/${terminationId}`, {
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
      setIsDeleting(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "PPP")
    } catch (error) {
      return dateString
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Termination Details</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">Loading...</div>
        ) : termination ? (
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Employee ID</h4>
                <p className="mt-1">{termination.employee_id}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Company</h4>
                <p className="mt-1">{termination.company}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Notice Date</h4>
                <p className="mt-1">{formatDate(termination.notice_date)}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Termination Date</h4>
                <p className="mt-1">{formatDate(termination.termination_date)}</p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500">Reason</h4>
              <p className="mt-1 whitespace-pre-wrap">{termination.reason || "No reason provided"}</p>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center text-gray-500">Termination record not found</div>
        )}
      </DialogContent>
    </Dialog>
  )
}
