"use client"

import { Button } from "@/components/ui/button"
import { useCreateApproval } from "@/hooks/use-approval"
import { useState } from "react"
import { Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface ApprovalButtonProps {
  module: string
  recordId: string
  onSuccess?: () => void
  className?: string
}

export function ApprovalButton({ module, recordId, onSuccess, className }: ApprovalButtonProps) {
  const { createRequest, loading } = useCreateApproval()
  const [submitted, setSubmitted] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async () => {
    const result = await createRequest(module, recordId)

    if (result) {
      setSubmitted(true)
      toast({
        title: "Success",
        description: "Approval request submitted successfully",
      })

      if (onSuccess) {
        onSuccess()
      }
    } else {
      toast({
        title: "Error",
        description: "Failed to submit approval request",
        variant: "destructive",
      })
    }
  }

  if (submitted) {
    return (
      <Button disabled className={className}>
        Submitted for Approval
      </Button>
    )
  }

  return (
    <Button onClick={handleSubmit} disabled={loading} className={className}>
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Submit for Approval
    </Button>
  )
}
