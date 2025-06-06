"use client";

import React, { useState, } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";

interface VerificationStepProps {
  formData: {
    bvn: string;
    nin: string;
  };
  onSubmit: (data: { bvn: string; nin: string }) => void;
  loading: boolean;
}

const VerificationStep: React.FC<VerificationStepProps> = ({
  formData,
  onSubmit,
  loading,
  ninVerified,
  setNinVerified,
}) => {
  const [bvn, setBvn] = useState(formData.bvn || "");
  const [nin, setNin] = useState(formData.nin || "");

  // const [ninVerified, setNinVerified] = useState(false);
  const [bvnVerified, setBvnVerified] = useState(false);

  const [errors, setErrors] = useState<{ bvn: string; nin: string }>({
    bvn: "",
    nin: "",
  });

  const validateForm = (data: { bvn: string; nin: string }) => {
    const newErrors = { bvn: "", nin: "" };

    if (!data.bvn) newErrors.bvn = "BVN is required";
    else if (!/^\d{11}$/.test(data.bvn))
      newErrors.bvn = "BVN must be 11 digits";

    if (!data.nin) newErrors.nin = "NIN is required";
    else if (!/^\d{11}$/.test(data.nin))
      newErrors.nin = "NIN must be 11 digits";

    setErrors(newErrors);

    return !newErrors.bvn && !newErrors.nin;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm({ bvn, nin })) return;

    // Reset verification states and errors before starting
    setNinVerified(false);
    setBvnVerified(false);
    setErrors({ bvn: "", nin: "" });

    try {
      // Verify NIN via API
      const response = await fetch("/api/verify/nin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nin }),
      });

      const data = await response.json();

      if (!response.ok || !data.verified) {
        setErrors((prev) => ({
          ...prev,
          nin: data?.message || "NIN verification failed",
        }));
        setNinVerified(false);
      } else {
        setNinVerified(true);
      }

      // For BVN, here we only do client-side validation, so set verified true if valid
      if (/^\d{11}$/.test(bvn)) {
        setBvnVerified(true);
      } else {
        setErrors((prev) => ({
          ...prev,
          bvn: "BVN must be 11 digits",
        }));
        setBvnVerified(false);
      }

      // If both verified, call onSubmit with the data
      if (ninVerified && bvnVerified) {
        onSubmit({ bvn, nin });
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        nin: "An error occurred during verification",
      }));
      setNinVerified(false);
    }
  };
 


  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-green-700 mb-6">
          Step 1: Identity Verification
        </h2>
        <p className="text-gray-600 mb-4">
          Please provide your Bank Verification Number (BVN) and National
          Identification Number (NIN) for verification.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border-red-200">
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="bvn" className="text-base">
                  Bank Verification Number (BVN)
                </Label>
                <Input
                  id="bvn"
                  type="text"
                  placeholder="Enter your 11-digit BVN"
                  value={bvn}
                  onChange={(e) => setBvn(e.target.value)}
                  className={errors.bvn ? "border-red-500" : ""}
                  maxLength={11}
                  disabled={loading}
                />
                {errors.bvn && (
                  <p className="text-red-500 text-xs mt-1">{errors.bvn}</p>
                )}
                {bvnVerified && (
                  <div className="flex items-center text-green-600 text-sm mt-1">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    <span>BVN verified</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="nin" className="text-base">
                  National Identification Number (NIN)
                </Label>
                <Input
                  id="nin"
                  type="text"
                  placeholder="Enter your 11-digit NIN"
                  value={nin}
                  onChange={(e) => setNin(e.target.value)}
                  className={errors.nin ? "border-red-500" : ""}
                  maxLength={11}
                  disabled={loading}
                />
                {errors.nin && (
                  <p className="text-red-500 text-xs mt-1">{errors.nin}</p>
                )}
                {ninVerified && (
                  <div className="flex items-center text-green-600 text-sm mt-1">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    <span>NIN verified</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 flex-shrink-0" />
            <div className="text-sm text-yellow-700">
              <p className="font-medium">Important</p>
              <p>
                Please ensure that you enter your correct BVN and NIN. These
                will be used to verify your identity and cannot be changed
                later.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={loading}
            className="bg-green-700 hover:bg-green-800"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify & Continue"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default VerificationStep;
