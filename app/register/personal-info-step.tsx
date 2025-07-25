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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const LoadingIcon = () => {
  return (
    <svg
      style={{ animation: "spin 1s linear infinite" }}
      width="58"
      height="58"
      viewBox="0 0 1024 1024"
      xmlns="http://www.w3.org/2000/svg"
      fill="#16610E"
      stroke="#16610E"
    >
      <g id="SVGRepo_iconCarrier">
        <path
          fill="#16610E"
          d="M512 64a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V96a32 32 0 0 1 32-32zm0 640a32 32 0 0 1 32 32v192a32 32 0 1 1-64 0V736a32 32 0 0 1 32-32zm448-192a32 32 0 0 1-32 32H736a32 32 0 1 1 0-64h192a32 32 0 0 1 32 32zm-640 0a32 32 0 0 1-32 32H96a32 32 0 0 1 0-64h192a32 32 0 0 1 32 32zM195.2 195.2a32 32 0 0 1 45.248 0L376.32 331.008a32 32 0 0 1-45.248 45.248L195.2 240.448a32 32 0 0 1 0-45.248zm452.544 452.544a32 32 0 0 1 45.248 0L828.8 783.552a32 32 0 0 1-45.248 45.248L647.744 692.992a32 32 0 0 1 0-45.248zM828.8 195.264a32 32 0 0 1 0 45.184L692.992 376.32a32 32 0 0 1-45.248-45.248l135.808-135.808a32 32 0 0 1 45.248 0zm-452.544 452.48a32 32 0 0 1 0 45.248L240.448 828.8a32 32 0 0 1-45.248-45.248l135.808-135.808a32 32 0 0 1 45.248 0z"
        />
      </g>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </svg>
  );
};

const formSchema = z.object({
  title: z.enum(["mr", "mrs", "miss", "dr", "prof", "chief"], { message: "Please select a title" }),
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
  maritalStatus: z.enum(["single", "married", "divorced", "widowed"], { message: "Please select a marital status" }),
  stateorigin: z.string().min(1, { message: "Please select a state of origin" }),
  lga: z.string().min(1, { message: "Please select an LGA" }),
  stateres: z.string().min(1, { message: "Please select a state of residence" }),
  address: z
    .string()
    .max(300, { message: "Address must not be 300 characters or more" }),
});

interface PersonalInfoStepProps {
  formData: {
    title?: string;
    surname?: string;
    firstName?: string;
    otherNames?: string;
    phoneNumber?: string;
    email?: string;
    dateOfBirth?: string;
    sex?: string;
    maritalStatus?: string;
    stateOfOrigin?: string;
    lga?: string;
    stateOfResidence?: string;
    addressStateOfResidence?: string;
    nextOfKinName?: string;
    nextOfKinRelationship?: string;
    nextOfKinPhoneNumber?: string;
    nextOfKinAddress?: string;
    [key: string]: any;
  };
  updateFormData: (data: any) => void;
  validateStep: () => boolean;
  handlePersonalInfoSubmit: (data: any) => void;
  loading: boolean;
  stepThreeHandle: () => void;
}

export default function ProfileForm({
  formData,
  updateFormData,
  validateStep,
  handlePersonalInfoSubmit,
  loading,
  stepThreeHandle,
}: PersonalInfoStepProps) {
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
    setValue,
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

  const [autoFillModal, setAutoFillModal] = useState(true);
  useEffect(() => {
    setTimeout(() => {
      setAutoFillModal(false);
    }, 8000);
  }, []);
  return (
    <section>
      {autoFillModal && (
        <section className="w-full h-screen bg-black/20 flex items-center justify-center fixed z-40 left-0 top-0">
          <div className="max-w-[450px] w-[50%] h-[350px] flex flex-col items-center justify-center bg-white rounded-[8px] px-5">
            <span className="w-full h-full flex flex-col items-center justify-center gap-5">
              <LoadingIcon />

              <span className="flex flex-col items-center justify-center gap-1">
                <span className="text-[28px] font-semibold">Loading data!</span>
                <span className="text-[16px] text-center text-[#393E46]">
                  Please wait
                </span>
              </span>
            </span>
          </div>
        </section>
      )}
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
              onValueChange={(value: "mr" | "mrs" | "miss" | "dr" | "prof" | "chief") => setValue("title", value)}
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
              onValueChange={(value: "single" | "married" | "divorced" | "widowed") => setValue("maritalStatus", value)}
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
