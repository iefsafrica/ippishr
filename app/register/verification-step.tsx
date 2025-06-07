"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface VerificationStepProps {
  formData: {
    bvn: string;
    nin: string;
  };
  onSubmit: (data: { bvn: string; nin: string }) => void;
  loading: boolean;
  ninVerified: boolean;
  setNinVerified: (v: boolean) => void;
}

const SuccessIcon = () => {
  return (
    <svg
      fill="#15803d "
      height="80px"
      width="80px"
      version="1.1"
      id="Layer_1"
      // xmlns="http://www.w3.org/2000/svg"
      // xmlns:xlink="http://www.w3.org/1999/xlink"
      viewBox="0 0 512.078 512.078"
      // xml:space="preserve"
    >
      <g id="SVGRepo_bgCarrier" strokeWidth="0" />

      <g
        id="SVGRepo_tracerCarrier"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <g id="SVGRepo_iconCarrier">
        {" "}
        <g>
          {" "}
          <g>
            {" "}
            <g>
              {" "}
              <path d="M508.087,2.425c-4.587-3.733-11.307-3.093-15.04,1.493l-306.56,374.827L92.94,284.771 c-4.267-4.053-10.987-4.053-15.04,0.213c-4.053,4.16-4.053,10.667,0,14.827l101.867,102.4c2.027,2.027,4.693,3.093,7.573,3.2 h0.533c2.987-0.107,5.867-1.6,7.787-3.947l314.133-384C513.314,12.985,512.674,6.264,508.087,2.425z" />{" "}
              <path d="M387.447,256.291c-5.76,1.28-9.28,7.04-8,12.8c2.987,13.227,4.587,26.773,4.587,40.32 c0,99.947-81.387,181.333-181.333,181.333S21.367,409.358,21.367,309.411S102.754,128.078,202.7,128.078 c27.947-0.107,55.573,6.4,80.533,18.88c5.333,2.56,11.733,0.427,14.293-4.907c2.56-5.227,0.427-11.52-4.8-14.187 c-27.947-13.973-58.773-21.227-90.027-21.12c-111.787,0-202.667,90.88-202.667,202.667S90.914,512.078,202.7,512.078 s202.667-90.88,202.667-202.667c0-15.147-1.707-30.293-5.12-45.12C398.967,258.531,393.207,254.904,387.447,256.291z" />{" "}
            </g>{" "}
          </g>{" "}
        </g>{" "}
      </g>
    </svg>
  );
};

const VerificationStep: React.FC<VerificationStepProps> = ({
  formData,
  onSubmit,
  loading,
  ninVerified,
  setNinVerified,
}) => {
  const [bvn, setBvn] = useState(formData.bvn || "");
  const [nin, setNin] = useState(formData.nin || "");

  const [bvnVerified, setBvnVerified] = useState(false);
  const [showPopover, setShowPopover] = useState(false);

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

    setNinVerified(false);
    setBvnVerified(false);
    setErrors({ bvn: "", nin: "" });

    try {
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

      if (/^\d{11}$/.test(bvn)) {
        setBvnVerified(true);
      } else {
        setErrors((prev) => ({
          ...prev,
          bvn: "BVN must be 11 digits",
        }));
        setBvnVerified(false);
      }

      if (data.verified && /^\d{11}$/.test(bvn)) {
        onSubmit({ bvn, nin });
        setShowPopover(true); // Show success modal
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
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-6">
              {/* BVN Input */}
              <div className="space-y-2">
                <Label htmlFor="bvn">Bank Verification Number (BVN)</Label>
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

              {/* NIN Input */}
              <div className="space-y-2">
                <Label htmlFor="nin">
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

        {/* Alert Box */}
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

        {/* Submit Button with Popover */}
        <div className="flex justify-end">
          <Dialog>
            <DialogTrigger className="w-fit h-fit px-3 py-2 rounded-[8px] text-white bg-green-700 hover:bg-green-800">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify & Continue"
                )}
            </DialogTrigger>
            <DialogContent className="max-w-[450px] h-[400px] flex flex-col items-center justify-center">
              <DialogHeader className="w-full h-full flex flex-col items-center justify-center gap-5">
                <DialogTitle>
                  <SuccessIcon />
                </DialogTitle>
                <DialogDescription className="flex flex-col items-center justify-center gap-5">
                  <p className="text-[28px] font-semibold">Success!</p>
                  <p className="text-[16px] text-center ">
                    Both your <span className="font-semibold">BVN</span> and <span className="font-semibold">NIN</span> have been successfully
                    verified.
                  </p>
                  <DialogTrigger className="w-fit h-fit px-6 py-3 rounded-[8px] text-white bg-green-700 hover:bg-green-800 text-[18px] mt-3 border-none outline-none">
                    Continue
                  </DialogTrigger>
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </div>
      </form>
    </div>
  );
};

export default VerificationStep;
