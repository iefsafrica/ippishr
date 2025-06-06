"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { nigerianStates, getLgasByState } from "./nigeria-data"

interface PersonalInfoStepProps {
  formData: any
  updateFormData: (data: any) => void
  validateStep: (step: number, isValid: boolean) => void
}

export default function PersonalInfoStepII({
  formData,
  updateFormData,
  validateStep,
}: `PersonalInfoStepProps`) {
  const [formState, setFormState] = useState({
    title: formData.title || "Mr",
    surname: formData.surname || "Doe",
    firstName: formData.firstName || "John",
    otherNames: formData.otherNames || "",
    phoneNumber: formData.phoneNumber || "08012345678",
    email: formData.email || "john.doe@example.com",
    dateOfBirth: formData.dateOfBirth || "1990-01-01",
    sex: formData.sex || "Male",
    maritalStatus: formData.maritalStatus || "Single",
    stateOfOrigin: formData.stateOfOrigin || "Lagos",
    lga: formData.lga || "",
    stateOfResidence: formData.stateOfResidence || "Lagos",
    addressStateOfResidence:
      formData.addressStateOfResidence || "123 Main Street, Lagos",
    nextOfKinName: formData.nextOfKinName || "Jane Doe",
    nextOfKinRelationship: formData.nextOfKinRelationship || "Spouse",
    nextOfKinPhoneNumber: formData.nextOfKinPhoneNumber || "08087654321",
    nextOfKinAddress: formData.nextOfKinAddress || "456 Side Street, Lagos",
  });

  const [availableLgas, setAvailableLgas] = useState([]);

  useEffect(() => {
    if (formState.stateOfOrigin) {
      const lgas = getLgasByState(formState.stateOfOrigin);
      setAvailableLgas(lgas);

      // Reset LGA if state changes and set to first available LGA
      if (formState.stateOfOrigin !== formData.stateOfOrigin) {
        setFormState((prev) => ({
          ...prev,
          lga: lgas.length > 0 ? lgas[0] : "",
        }));
      }
    }
  }, [formState.stateOfOrigin, formData.stateOfOrigin]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-green-700 mb-6">
          Step 2: Personal Information
        </h2>
        <p className="text-gray-600 mb-4">
          Please provide your personal details. All fields marked with an
          asterisk (*) are required.
        </p>
      </div>

      <Card className="border-red-200">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title*</Label>
              <Select>
                <SelectTrigger id="title" className={"border-red-500"}>
                  <SelectValue placeholder="Select title" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mr">Mr</SelectItem>
                  <SelectItem value="Mrs">Mrs</SelectItem>
                  <SelectItem value="Miss">Miss</SelectItem>
                  <SelectItem value="Dr">Dr</SelectItem>
                  <SelectItem value="Prof">Prof</SelectItem>
                  <SelectItem value="Chief">Chief</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="surname">Surname*</Label>
              <Input id="surname" className={"border-red-500"} />
              {/* {errors.surname && <p className="text-red-500 text-xs mt-1">{errors.surname}</p>} */}
            </div>

            <div className="space-y-2">
              <Label htmlFor="firstName">First Name*</Label>
              <Input id="firstName" className="border-red-500" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="otherNames">Other Names</Label>
              <Input id="otherNames" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Contact Phone Number*</Label>
              <Input
                id="phoneNumber"
                maxLength={11}
                className="border-red-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail Address*</Label>
              <Input id="email" type="email" className="border-red-500" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth*</Label>
              <Input
                id="dateOfBirth"
                type="date"
                className="border-red-500"
                max={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sex">Sex*</Label>
              <Select>
                <SelectTrigger id="sex" className="border-red-500">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maritalStatus">Marital Status*</Label>
              <Select>
                <SelectTrigger id="maritalStatus" className="border-red-500">
                  <SelectValue placeholder="Select marital status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Single">Single</SelectItem>
                  <SelectItem value="Married">Married</SelectItem>
                  <SelectItem value="Divorced">Divorced</SelectItem>
                  <SelectItem value="Widowed">Widowed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stateOfOrigin">State of Origin*</Label>
              <Select>
                <SelectTrigger id="stateOfOrigin" className="border-red-500">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {nigerianStates.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lga">Local Government Area*</Label>
              <Select>
                <SelectTrigger id="lga" className="border-red-500">
                  <SelectValue placeholder="Select LGA" />
                </SelectTrigger>
                <SelectContent>
                  {availableLgas.map((lga) => (
                    <SelectItem key={lga} value={lga}>
                      {lga}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stateOfResidence">State of Residence*</Label>
              <Select>
                <SelectTrigger id="stateOfResidence" className="border-red-500">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {nigerianStates.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="addressStateOfResidence">
                Address in State of Residence*
              </Label>
              <Textarea
                id="addressStateOfResidence"
                className="border-red-500"
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-red-200">
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4">
            Next of Kin Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="nextOfKinName">Next of Kin Name*</Label>
              <Input id="nextOfKinName" className="border-red-500" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nextOfKinRelationship">
                Next of Kin Relationship*
              </Label>
              <Select>
                <SelectTrigger
                  id="nextOfKinRelationship"
                  className="border-red-500"
                >
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Spouse">Spouse</SelectItem>
                  <SelectItem value="Parent">Parent</SelectItem>
                  <SelectItem value="Child">Child</SelectItem>
                  <SelectItem value="Sibling">Sibling</SelectItem>
                  <SelectItem value="Other Relative">Other Relative</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nextOfKinPhoneNumber">
                Next of Kin Phone Number*
              </Label>
              <Input
                id="nextOfKinPhoneNumber"
                maxLength={11}
                className="border-red-500"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="nextOfKinAddress">Next of Kin Address*</Label>
              <Textarea
                id="nextOfKinAddress"
                className="border-red-500"
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
