"use client"

import { useEffect, useState } from "react"

// Define the ApprovalRequest type
export type ApprovalRequest = {
  id: number
  workflowId: number
  module: string
  recordId: string
  requesterId: number
  status: string
  level1ApproverId?: number
  level1ApprovalDate?: string
  level2ApproverId?: number
  level2ApprovalDate?: string
  level3ApproverId?: number
  level3ApprovalDate?: string
  rejectedBy?: number
  rejectionDate?: string
  rejectionReason?: string
  createdAt: string
  updatedAt: string
}

// Hook to create an approval request
export function useCreateApproval() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [request, setRequest] = useState<ApprovalRequest | null>(null)

  const createRequest = async (module: string, recordId: string) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch("/api/approvals/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ module, recordId }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to create approval request")
      }

      const data = await response.json()

      if (data.request) {
        setRequest(data.request)
        return data.request
      }

      return null
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      console.error("Error creating approval request:", err)
      return null
    } finally {
      setLoading(false)
    }
  }

  return { createRequest, loading, error, request }
}

// Hook to get pending approvals for the current user
export function usePendingApprovals(module?: string) {
  const [requests, setRequests] = useState<ApprovalRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPendingApprovals = async () => {
      try {
        setLoading(true)
        const url = module ? `/api/approvals/pending?module=${module}` : "/api/approvals/pending"

        const response = await fetch(url)

        if (!response.ok) {
          throw new Error("Failed to fetch pending approvals")
        }

        const data = await response.json()
        setRequests(data.requests || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
        console.error("Error fetching pending approvals:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchPendingApprovals()
  }, [module])

  return { requests, loading, error }
}

// Hook to approve or reject a request
export function useApprovalActions() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const approveRequest = async (requestId: number, level: 1 | 2 | 3, comment?: string) => {
    try {
      setLoading(true)
      setError(null)
      setSuccess(false)

      const response = await fetch("/api/approvals/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestId, level, comment }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to approve request")
      }

      setSuccess(true)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      console.error("Error approving request:", err)
      return false
    } finally {
      setLoading(false)
    }
  }

  const rejectRequest = async (requestId: number, reason: string) => {
    try {
      setLoading(true)
      setError(null)
      setSuccess(false)

      const response = await fetch("/api/approvals/reject", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestId, reason }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to reject request")
      }

      setSuccess(true)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      console.error("Error rejecting request:", err)
      return false
    } finally {
      setLoading(false)
    }
  }

  return { approveRequest, rejectRequest, loading, error, success }
}

// Hook to get the approval status of a record
export function useApprovalStatus(module: string, recordId: string) {
  const [status, setStatus] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchApprovalStatus = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/approvals/status?module=${module}&recordId=${recordId}`)

        if (!response.ok) {
          throw new Error("Failed to fetch approval status")
        }

        const data = await response.json()
        setStatus(data.status)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
        console.error("Error fetching approval status:", err)
      } finally {
        setLoading(false)
      }
    }

    if (module && recordId) {
      fetchApprovalStatus()
    }
  }, [module, recordId])

  return { status, loading, error }
}
