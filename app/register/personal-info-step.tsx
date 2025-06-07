// "use client";

// import { useEffect, useState } from "react";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Textarea } from "@/components/ui/textarea";
// import { Card, CardContent } from "@/components/ui/card";
// import { nigerianStates, getLgasByState } from "./nigeria-data";
// import { Button } from "@/components/ui/button";

// interface PersonalInfoStepProps {
//   formData: any
//   updateFormData: (data: any) => void
//   validateStep: (step: number, isValid: boolean) => void
// }

// export default function PersonalInfoStep({
//   formData,
//   updateFormData,
//   validateStep,
// }: PersonalInfoStepProps) {
//   const [formState, setFormState] = useState({
//     title: formData.title || "Mr",
//     surname: formData.surname || "Doe",
//     firstName: formData.firstName || "John",
//     otherNames: formData.otherNames || "",
//     phoneNumber: formData.phoneNumber || "08012345678",
//     email: formData.email || "john.doe@example.com",
//     dateOfBirth: formData.dateOfBirth || "1990-01-01",
//     sex: formData.sex || "Male",
//     maritalStatus: formData.maritalStatus || "Single",
//     stateOfOrigin: formData.stateOfOrigin || "Lagos",
//     lga: formData.lga || "",
//     stateOfResidence: formData.stateOfResidence || "Lagos",
//     addressStateOfResidence:
//       formData.addressStateOfResidence || "123 Main Street, Lagos",
//     nextOfKinName: formData.nextOfKinName || "Jane Doe",
//     nextOfKinRelationship: formData.nextOfKinRelationship || "Spouse",
//     nextOfKinPhoneNumber: formData.nextOfKinPhoneNumber || "08087654321",
//     nextOfKinAddress: formData.nextOfKinAddress || "456 Side Street, Lagos",
//   });

//   const [errors, setErrors] = useState<{ [key: string]: string }>({
// "title",
//     "surname",
//     "firstName",
//     "phoneNumber",
//     "email",
//     "dateOfBirth",
//     "sex",
//     "maritalStatus",
//     "stateOfOrigin",
//     "lga",
//     "stateOfResidence",
//     "addressStateOfResidence",
//     "nextOfKinName",
//     "nextOfKinRelationship",
//     "nextOfKinPhoneNumber",
//     "nextOfKinAddress",
//   });

//   // const [errors, setErrors] = useState([
//   //   "title",
//   //   "surname",
//   //   "firstName",
//   //   "phoneNumber",
//   //   "email",
//   //   "dateOfBirth",
//   //   "sex",
//   //   "maritalStatus",
//   //   "stateOfOrigin",
//   //   "lga",
//   //   "stateOfResidence",
//   //   "addressStateOfResidence",
//   //   "nextOfKinName",
//   //   "nextOfKinRelationship",
//   //   "nextOfKinPhoneNumber",
//   //   "nextOfKinAddress",
//   // ]);
//   const [availableLgas, setAvailableLgas] = useState([]);

//   useEffect(() => {
//     if (formState.stateOfOrigin) {
//       const lgas = getLgasByState(formState.stateOfOrigin);
//       setAvailableLgas(lgas);

//       // Reset LGA if state changes and set to first available LGA
//       if (formState.stateOfOrigin !== formData.stateOfOrigin) {
//         setFormState((prev) => ({
//           ...prev,
//           lga: lgas.length > 0 ? lgas[0] : "",
//         }));
//       }
//     }
//   }, [formState.stateOfOrigin, formData.stateOfOrigin]);

//   // Auto-validate the step for testing purposes
//   useEffect(() => {
//     const requiredFields = [
//       "title",
//       "surname",
//       "firstName",
//       "phoneNumber",
//       "email",
//       "dateOfBirth",
//       "sex",
//       "maritalStatus",
//       "stateOfOrigin",
//       "lga",
//       "stateOfResidence",
//       "addressStateOfResidence",
//       "nextOfKinName",
//       "nextOfKinRelationship",
//       "nextOfKinPhoneNumber",
//       "nextOfKinAddress",
//     ];

//     // const isValid = requiredFields.every((field) => formState[field] && formState[field].trim() !== "")

//     // Validate email format
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     const isEmailValid = emailRegex.test(formState.email);

//     // Validate phone number (simple check for now)
//     const isPhoneValid = formState.phoneNumber.length >= 10;

//     // validateStep(2, isValid && isEmailValid && isPhoneValid)

//     // Update parent form data
//     updateFormData(formState);
//   }, [formState, validateStep, updateFormData]);

//   const handleChange = (field, value) => {
//     setFormState((prev) => ({ ...prev, [field]: value }));
//   };

//   return (
//     <div className="space-y-8 w-full h-[400px] bg-black/50">
//       <div>
//         <h2 className="text-2xl font-bold text-green-700 mb-6">
//           Step 2: Personal Information
//         </h2>
//         <p className="text-gray-600 mb-4">
//           Please provide your personal details. All fields marked with an
//           asterisk (*) are required.
//         </p>
//       </div>

//       <Card className="border-red-200">
//         <CardContent className="pt-6">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             <div className="space-y-2">
//               <Label htmlFor="title">Title*</Label>
//               <Select
//                 value={formState.title}
//                 onValueChange={(value) => handleChange("title", value)}
//               >
//                 <SelectTrigger
//                   id="title"
//                   className={errors[0] ? "border-red-500" : ""}
//                 >
//                   <SelectValue placeholder="Select title" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Mr">Mr</SelectItem>
//                   <SelectItem value="Mrs">Mrs</SelectItem>
//                   <SelectItem value="Miss">Miss</SelectItem>
//                   <SelectItem value="Dr">Dr</SelectItem>
//                   <SelectItem value="Prof">Prof</SelectItem>
//                   <SelectItem value="Chief">Chief</SelectItem>
//                 </SelectContent>
//               </Select>
//               {errors[0] && (
//                 <p className="text-red-500 text-xs mt-1">{errors[0]}</p>
//               )}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="surname">Surname*</Label>
//               <Input
//                 id="surname"
//                 value={formState.surname}
//                 onChange={(e) => handleChange("surname", e.target.value)}
//                 className={errors[1] ? "border-red-500" : ""}
//               />
//               {errors[1] && (
//                 <p className="text-red-500 text-xs mt-1">{errors[1]}</p>
//               )}
//             </div>

//             {/* <div className="space-y-2">
//               <Label htmlFor="firstName">First Name*</Label>
//               <Input
//                 id="firstName"
//                 value={formState.firstName}
//                 onChange={(e) => handleChange("firstName", e.target.value)}
//                 className={errors.firstName ? "border-red-500" : ""}
//               />
//               {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="otherNames">Other Names</Label>
//               <Input
//                 id="otherNames"
//                 value={formState.otherNames}
//                 onChange={(e) => handleChange("otherNames", e.target.value)}
//               />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="phoneNumber">Contact Phone Number*</Label>
//               <Input
//                 id="phoneNumber"
//                 value={formState.phoneNumber}
//                 onChange={(e) => handleChange("phoneNumber", e.target.value)}
//                 maxLength={11}
//                 className={errors.phoneNumber ? "border-red-500" : ""}
//               />
//               {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="email">E-mail Address*</Label>
//               <Input
//                 id="email"
//                 type="email"
//                 value={formState.email}
//                 onChange={(e) => handleChange("email", e.target.value)}
//                 className={errors.email ? "border-red-500" : ""}
//               />
//               {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="dateOfBirth">Date of Birth*</Label>
//               <Input
//                 id="dateOfBirth"
//                 type="date"
//                 value={formState.dateOfBirth}
//                 onChange={(e) => handleChange("dateOfBirth", e.target.value)}
//                 className={errors.dateOfBirth ? "border-red-500" : ""}
//                 max={new Date().toISOString().split("T")[0]}
//               />
//               {errors.dateOfBirth && <p className="text-red-500 text-xs mt-1">{errors.dateOfBirth}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="sex">Sex*</Label>
//               <Select value={formState.sex} onValueChange={(value) => handleChange("sex", value)}>
//                 <SelectTrigger id="sex" className={errors.sex ? "border-red-500" : ""}>
//                   <SelectValue placeholder="Select gender" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Male">Male</SelectItem>
//                   <SelectItem value="Female">Female</SelectItem>
//                 </SelectContent>
//               </Select>
//               {errors.sex && <p className="text-red-500 text-xs mt-1">{errors.sex}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="maritalStatus">Marital Status*</Label>
//               <Select value={formState.maritalStatus} onValueChange={(value) => handleChange("maritalStatus", value)}>
//                 <SelectTrigger id="maritalStatus" className={errors.maritalStatus ? "border-red-500" : ""}>
//                   <SelectValue placeholder="Select marital status" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Single">Single</SelectItem>
//                   <SelectItem value="Married">Married</SelectItem>
//                   <SelectItem value="Divorced">Divorced</SelectItem>
//                   <SelectItem value="Widowed">Widowed</SelectItem>
//                 </SelectContent>
//               </Select>
//               {errors.maritalStatus && <p className="text-red-500 text-xs mt-1">{errors.maritalStatus}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="stateOfOrigin">State of Origin*</Label>
//               <Select value={formState.stateOfOrigin} onValueChange={(value) => handleChange("stateOfOrigin", value)}>
//                 <SelectTrigger id="stateOfOrigin" className={errors.stateOfOrigin ? "border-red-500" : ""}>
//                   <SelectValue placeholder="Select state" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {nigerianStates.map((state) => (
//                     <SelectItem key={state} value={state}>
//                       {state}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               {errors.stateOfOrigin && <p className="text-red-500 text-xs mt-1">{errors.stateOfOrigin}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="lga">Local Government Area*</Label>
//               <Select
//                 value={formState.lga}
//                 onValueChange={(value) => handleChange("lga", value)}
//                 disabled={!formState.stateOfOrigin}
//               >
//                 <SelectTrigger id="lga" className={errors.lga ? "border-red-500" : ""}>
//                   <SelectValue placeholder="Select LGA" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {availableLgas.map((lga) => (
//                     <SelectItem key={lga} value={lga}>
//                       {lga}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               {errors.lga && <p className="text-red-500 text-xs mt-1">{errors.lga}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="stateOfResidence">State of Residence*</Label>
//               <Select
//                 value={formState.stateOfResidence}
//                 onValueChange={(value) => handleChange("stateOfResidence", value)}
//               >
//                 <SelectTrigger id="stateOfResidence" className={errors.stateOfResidence ? "border-red-500" : ""}>
//                   <SelectValue placeholder="Select state" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {nigerianStates.map((state) => (
//                     <SelectItem key={state} value={state}>
//                       {state}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               {errors.stateOfResidence && <p className="text-red-500 text-xs mt-1">{errors.stateOfResidence}</p>}
//             </div>

//             <div className="space-y-2 md:col-span-2">
//               <Label htmlFor="addressStateOfResidence">Address in State of Residence*</Label>
//               <Textarea
//                 id="addressStateOfResidence"
//                 value={formState.addressStateOfResidence}
//                 onChange={(e) => handleChange("addressStateOfResidence", e.target.value)}
//                 className={errors.addressStateOfResidence ? "border-red-500" : ""}
//                 rows={3}
//               />
//               {errors.addressStateOfResidence && (
//                 <p className="text-red-500 text-xs mt-1">{errors.addressStateOfResidence}</p>
//               )}
//             </div>
//           </div>
//         </CardContent>
//       </Card>

//       <Card className="border-red-200">
//         <CardContent className="pt-6">
//           <h3 className="text-lg font-semibold mb-4">Next of Kin Information</h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             <div className="space-y-2">
//               <Label htmlFor="nextOfKinName">Next of Kin Name*</Label>
//               <Input
//                 id="nextOfKinName"
//                 value={formState.nextOfKinName}
//                 onChange={(e) => handleChange("nextOfKinName", e.target.value)}
//                 className={errors.nextOfKinName ? "border-red-500" : ""}
//               />
//               {errors.nextOfKinName && <p className="text-red-500 text-xs mt-1">{errors.nextOfKinName}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="nextOfKinRelationship">Next of Kin Relationship*</Label>
//               <Select
//                 value={formState.nextOfKinRelationship}
//                 onValueChange={(value) => handleChange("nextOfKinRelationship", value)}
//               >
//                 <SelectTrigger
//                   id="nextOfKinRelationship"
//                   className={errors.nextOfKinRelationship ? "border-red-500" : ""}
//                 >
//                   <SelectValue placeholder="Select relationship" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Spouse">Spouse</SelectItem>
//                   <SelectItem value="Parent">Parent</SelectItem>
//                   <SelectItem value="Child">Child</SelectItem>
//                   <SelectItem value="Sibling">Sibling</SelectItem>
//                   <SelectItem value="Other Relative">Other Relative</SelectItem>
//                 </SelectContent>
//               </Select>
//               {errors.nextOfKinRelationship && (
//                 <p className="text-red-500 text-xs mt-1">{errors.nextOfKinRelationship}</p>
//               )}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="nextOfKinPhoneNumber">Next of Kin Phone Number*</Label>
//               <Input
//                 id="nextOfKinPhoneNumber"
//                 value={formState.nextOfKinPhoneNumber}
//                 onChange={(e) => handleChange("nextOfKinPhoneNumber", e.target.value)}
//                 maxLength={11}
//                 className={errors.nextOfKinPhoneNumber ? "border-red-500" : ""}
//               />
//               {errors.nextOfKinPhoneNumber && (
//                 <p className="text-red-500 text-xs mt-1">{errors.nextOfKinPhoneNumber}</p>
//               )}
//             </div>

//             <div className="space-y-2 md:col-span-2">
//               <Label htmlFor="nextOfKinAddress">Next of Kin Address*</Label>
//               <Textarea
//                 id="nextOfKinAddress"
//                 value={formState.nextOfKinAddress}
//                 onChange={(e) => handleChange("nextOfKinAddress", e.target.value)}
//                 className={errors.nextOfKinAddress ? "border-red-500" : ""}
//                 rows={3}
//               />
//               {errors.nextOfKinAddress && <p className="text-red-500 text-xs mt-1">{errors.nextOfKinAddress}</p>}
//             </div> */}
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import { nigerianStates, getLgasByState } from "./nigeria-data";
import { Controller } from "react-hook-form";


const formSchema = z.object({
  surname: z.string().min(2, { message: "Surname too short" }),
  firstname: z.string().min(2, { message: "First name too short" }),
  othername: z.string().min(2, { message: "Other names too short" }),
  contact: z
    .string()
    .min(11, { message: "Phone number must be at least 11 characters" })
    .max(14, { message: "Phone number must not exceed 14 characters" }),
  email: z.string().min(6, { message: "Invalid email address" }),
  dob: z.string().min(10, { message: "Date of birth is required" }),
  sex: z.enum(["male", "female"], { message: "Please select a gender" }),
  address: z.string().max(300, { message: "Address must not be 300 characters or more" }),
});

export default function ProfileForm({
  formData,
  updateFormData,
  validateStep,
  handlePersonalInfoSubmit,
  loading,
  stepThreeHandle,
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

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data) => {
    console.log(data); // or handle it however you want
  };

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
    <section>
      <div>
        <h2 className="text-2xl font-bold text-green-700 mb-6">
          Step 2: Personal Information
        </h2>
        <p className="text-gray-600 mb-4">
          Please provide your personal details. All fields marked with an
          asterisk (*) are required.
        </p>
      </div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 flex flex-wrap justify-between items-start"
      >
        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full ">
            <Label htmlFor="title">Title*</Label>
            <Select
              onValueChange={(value) => setValue("title", value)}
              defaultValue=""
            >
              <SelectTrigger>
                <SelectValue placeholder="Select title" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mr">Mr</SelectItem>
                <SelectItem value="mrs">Mrs</SelectItem>
                <SelectItem value="miss">Miss</SelectItem>
                <SelectItem value="dr">Dr</SelectItem>
                <SelectItem value="prof">Prof</SelectItem>
                <SelectItem value="chief">Chief</SelectItem>
              </SelectContent>
            </Select>
            {errors.title && (
              <p className="text-red-500 text-sm">{errors.title.message}</p>
            )}
          </div>
          <div className="w-full">
            <Label htmlFor="Surname">Surname*</Label>
            <Input id="surname" {...register("surname")} />
            {errors.surname && (
              <p className="text-red-500 text-sm">{errors.surname.message}</p>
            )}
          </div>
        </div>

        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full">
            <Label htmlFor="firstname">First Name*</Label>
            <Input id="firstname" {...register("firstname")} />
            {errors.firstname && (
              <p className="text-red-500 text-sm">{errors.firstname.message}</p>
            )}
          </div>
          <div className="w-full">
            <Label htmlFor="othername">Other Name</Label>
            <Input id="othername" {...register("othername")} />
          </div>
        </div>

        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full">
            <Label htmlFor="contact">Contact Phone Number*</Label>
            <Input id="contact" {...register("contact")} />
            {errors.contact && (
              <p className="text-red-500 text-sm">{errors.contact.message}</p>
            )}
          </div>
          <div className="w-full">
            <Label htmlFor="email">E-mail Address*</Label>
            <Input id="email" {...register("email")} />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full">
            <Label htmlFor="dob">Date of Birth</Label>
            <Input id="dob" type="date" {...register("dob")} />
            {errors.dob && (
              <p className="text-red-500 text-sm">{errors.dob.message}</p>
            )}
          </div>
          <div className="w-full ">
            {/* <Label htmlFor="sex">Sex*</Label>
            <Select
              onValueChange={(value) => setValue("sex", value)}
              defaultValue=""
            >
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
            {errors.sex && (
              <p className="text-red-500 text-sm">{errors.sex.message}</p>
            )} */}
            <Controller
              control={control}
              name="sex"
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.sex && (
              <p className="text-red-500 text-sm">{errors.sex.message}</p>
            )}
          </div>
        </div>

        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full ">
            <Label htmlFor="maritalStatus">Marital Status*</Label>
            <Select
              onValueChange={(value) => setValue("maritalStatus", value)}
              defaultValue=""
            >
              <SelectTrigger>
                <SelectValue placeholder="Select marital status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single</SelectItem>
                <SelectItem value="married">Married</SelectItem>
                <SelectItem value="divorced">Divorced</SelectItem>
                <SelectItem value="widowed">Widowed</SelectItem>
              </SelectContent>
            </Select>
            {errors.maritalStatus && (
              <p className="text-red-500 text-sm">
                {errors.maritalStatus.message}
              </p>
            )}
          </div>
          <div className="w-full ">
            <Label htmlFor="stateorigin">State of Origin*</Label>
            <Select
              onValueChange={(value) => setValue("stateorigin", value)}
              defaultValue=""
            >
              <SelectTrigger>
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
            {errors.stateorigin && (
              <p className="text-red-500 text-sm">
                {errors.stateorigin.message}
              </p>
            )}
          </div>
        </div>

        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full ">
            <Label htmlFor="lga">Local Government Area*</Label>
            <Select
              onValueChange={(value) => setValue("lga", value)}
              defaultValue=""
            >
              <SelectTrigger>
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
            {errors.lga && (
              <p className="text-red-500 text-sm">{errors.lga.message}</p>
            )}
          </div>
          <div className="w-full ">
            <Label htmlFor="stateres">State of Residence*</Label>
            <Select
              onValueChange={(value) => setValue("stateres", value)}
              defaultValue=""
            >
              <SelectTrigger>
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
            {errors.stateres && (
              <p className="text-red-500 text-sm">{errors.stateres.message}</p>
            )}
          </div>
        </div>

        <div className="w-full h-[230px] mb-5">
          <Label htmlFor="address">Address in State of Residence*</Label>
          <Textarea
            id="address"
            {...register("address")}
            className="w-full h-[90%] resize-none"
          />
          {errors.address && (
            <p className="text-red-500 text-sm">{errors.address.message}</p>
          )}
        </div>

        <Button type="submit" className="mt-3" onClick={stepThreeHandle}>
          {loading ? "Submitting..." : "Submit"}
        </Button>
      </form>
    </section>
  );
}
