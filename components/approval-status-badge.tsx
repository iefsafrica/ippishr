"use client"

import { Badge } from "@/components/ui/badge"
import { useApprovalStatus } from "@/hooks/use-approval"
import { CheckCircle, Clock, AlertTriangle, XCircle } from "lucide-react"

interface ApprovalStatusBadgeProps {
  module: string
  recordId: string
}

export function ApprovalStatusBadge({ module, recordId }: ApprovalStatusBadgeProps) {
  const { status, loading } = useApprovalStatus(module, recordId)

  if (loading) {
    return null // Or a loading indicator
  }

  if (!status) {
    return null // No approval required or not found
  }

  switch (status) {
    case "pending":
      return (
        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
          <Clock className="h-3 w-3 mr-1" />
          Pending Approval
        </Badge>
      )
    case "approved_level_1":
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Approved (Level 1)
        </Badge>
      )
    case "approved_level_2":
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Approved (Level 2)
        </Badge>
      )
    case "completed":
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Fully Approved
        </Badge>
      )
    case "rejected":
      return (
        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
          <XCircle className="h-3 w-3 mr-1" />
          Rejected
        </Badge>
      )
    default:
      return (
        <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
          <AlertTriangle className="h-3 w-3 mr-1" />
          Unknown Status
        </Badge>
      )
  }
}
