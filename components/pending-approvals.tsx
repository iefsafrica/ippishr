"use client"

import { usePendingApprovals, useApprovalActions } from "@/hooks/use-approval"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, CheckCircle, XCircle } from "lucide-react"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"

interface PendingApprovalsProps {
  module?: string
  title?: string
  description?: string
}

export function PendingApprovals({ module, title = "Pending Approvals", description }: PendingApprovalsProps) {
  const { requests, loading } = usePendingApprovals(module)
  const { approveRequest, rejectRequest, loading: actionLoading } = useApprovalActions()
  const [selectedRequest, setSelectedRequest] = useState<number | null>(null)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")
  const { toast } = useToast()

  const handleApprove = async (requestId: number) => {
    setSelectedRequest(requestId)

    // Determine the approval level based on the request status
    const request = requests.find((r) => r.id === requestId)

    if (!request) {
      return
    }

    let level: 1 | 2 | 3 = 1

    if (request.status === "approved_level_1") {
      level = 2
    } else if (request.status === "approved_level_2") {
      level = 3
    }

    const success = await approveRequest(requestId, level)

    if (success) {
      toast({
        title: "Success",
        description: "Request approved successfully",
      })

      // Refresh the list
      window.location.reload()
    } else {
      toast({
        title: "Error",
        description: "Failed to approve request",
        variant: "destructive",
      })
    }

    setSelectedRequest(null)
  }

  const handleReject = async () => {
    if (!selectedRequest || !rejectionReason) {
      return
    }

    const success = await rejectRequest(selectedRequest, rejectionReason)

    if (success) {
      toast({
        title: "Success",
        description: "Request rejected successfully",
      })

      // Refresh the list
      window.location.reload()
    } else {
      toast({
        title: "Error",
        description: "Failed to reject request",
        variant: "destructive",
      })
    }

    setShowRejectDialog(false)
    setSelectedRequest(null)
    setRejectionReason("")
  }

  const openRejectDialog = (requestId: number) => {
    setSelectedRequest(requestId)
    setShowRejectDialog(true)
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading approvals...</span>
        </CardContent>
      </Card>
    )
  }

  if (requests.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="text-center py-8 text-muted-foreground">No pending approvals found.</CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {requests.map((request) => (
              <Card key={request.id} className="overflow-hidden">
                <CardHeader className="bg-muted/50 py-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-base">
                        {request.module.charAt(0).toUpperCase() + request.module.slice(1).replace(/_/g, " ")}
                      </CardTitle>
                      <CardDescription>Record ID: {request.recordId}</CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                      {request.status === "pending"
                        ? "Pending Approval"
                        : request.status === "approved_level_1"
                          ? "Needs Level 2 Approval"
                          : "Needs Level 3 Approval"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardFooter className="flex justify-end gap-2 py-3">
                  <Button
                    variant="outline"
                    onClick={() => openRejectDialog(request.id)}
                    disabled={actionLoading && selectedRequest === request.id}
                  >
                    {actionLoading && selectedRequest === request.id && showRejectDialog ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="mr-2 h-4 w-4 text-red-500" />
                    )}
                    Reject
                  </Button>
                  <Button
                    onClick={() => handleApprove(request.id)}
                    disabled={actionLoading && selectedRequest === request.id}
                  >
                    {actionLoading && selectedRequest === request.id && !showRejectDialog ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle className="mr-2 h-4 w-4" />
                    )}
                    Approve
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
            <DialogDescription>Please provide a reason for rejecting this request.</DialogDescription>
          </DialogHeader>
          <Textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Enter rejection reason..."
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={!rejectionReason || actionLoading}>
              {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
