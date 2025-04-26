"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"

interface VerificationStepProps {
  formData: any
  onSubmit: (data: any) => void
  loading: boolean
}

export default function VerificationStep({ formData, onSubmit, loading }: VerificationStepProps) {
  const [bvn, setBvn] = useState(formData.bvn || "")
  const [nin, setNin] = useState(formData.nin || "")
  const [errors, setErrors] = useState({ bvn: "", nin: "" })

  const validateForm = () => {
    const newErrors = { bvn: "", nin: "" }
    let isValid = true

    if (!bvn) {
      newErrors.bvn = "BVN is required"
      isValid = false
    } else if (bvn.length !== 11 || !/^\d+$/.test(bvn)) {
      newErrors.bvn = "BVN must be 11 digits"
      isValid = false
    }

    if (!nin) {
      newErrors.nin = "NIN is required"
      isValid = false
    } else if (nin.length !== 11 || !/^\d+$/.test(nin)) {
      newErrors.nin = "NIN must be 11 digits"
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (validateForm()) {
      onSubmit({ bvn, nin })
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bvn">Bank Verification Number (BVN)</Label>
              <Input
                id="bvn"
                type="text"
                placeholder="Enter your 11-digit BVN"
                value={bvn}
                onChange={(e) => setBvn(e.target.value)}
                maxLength={11}
              />
              {errors.bvn && <p className="text-red-500 text-sm">{errors.bvn}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="nin">National Identification Number (NIN)</Label>
              <Input
                id="nin"
                type="text"
                placeholder="Enter your 11-digit NIN"
                value={nin}
                onChange={(e) => setNin(e.target.value)}
                maxLength={11}
              />
              {errors.nin && <p className="text-red-500 text-sm">{errors.nin}</p>}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Verifying..." : "Verify & Continue"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
