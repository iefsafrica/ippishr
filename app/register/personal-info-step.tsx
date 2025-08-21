"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";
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

// Define your form schema
const formSchema = z.object({
  title: z.enum(["mr", "mrs", "miss", "dr", "prof", "chief"], {
    message: "Please select a title",
  }),
  surname: z.string().min(2, { message: "Surname too short" }),
  firstname: z.string().min(2, { message: "First name too short" }),
  othername: z.string().min(2, { message: "Other names too short" }),
  nok_name: z.string().min(2, { message: "Next of Kin names too short" }),
  contact: z
    .string()
    .min(11, { message: "Phone number must be at least 11 characters" })
    .max(14, { message: "Phone number must not exceed 14 characters" }),
  nok_phone: z
    .string()
    .min(11, { message: "Phone number must be at least 11 characters" })
    .max(14, { message: "Phone number must not exceed 14 characters" }),
  email: z.string().min(6, { message: "Invalid email address" }),
  dob: z.string().min(10, { message: "Date of birth is required" }),
  sex: z.enum(["male", "female"], { message: "Please select a gender" }),
  maritalStatus: z.enum(["single", "married", "divorced", "widowed"], {
    message: "Please select a marital status",
  }),
  stateorigin: z
    .string()
    .min(1, { message: "Please select a state of origin" }),
  lga: z.string().min(1, { message: "Please select an LGA" }),
  stateres: z
    .string()
    .min(1, { message: "Please select a state of residence" }),
  nok_relationship: z
    .string()
    .min(1, { message: "Please select a next of kin relationship" }),
  address: z
    .string()
    .max(300, { message: "Address must not be 300 characters or more" }),
  nok_address: z
    .string()
    .max(300, { message: "Address must not be 300 characters or more" }),
});

// Infer the type from your schema
type FormValues = z.infer<typeof formSchema>;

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

type VerifiedPerson = {
  title: string;
  surname: string;
  firstname: string;
  othername: string;
  telephoneno: string;
  email: string;
  birthdate: string;
  gender: string;
  maritalstatus: string;
  state_of_origin: string;
  birthlga: string;
  residence_state: string;
  address: string;
  nok_address1: string;

  // Next of Kin fields
  nok_firstname: string;
  nok_middlename: string;
  nok_surname: string;
  nok_relationship: string;
  nok_address: string;
};

export default function ProfileForm({
  formData,
  updateFormData,
  validateStep,
  handlePersonalInfoSubmit,
  loading,
  stepThreeHandle,
  verifiedNIN,
}: PersonalInfoStepProps & { verifiedNIN: VerifiedPerson }) {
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
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
  });

  // Move this to the top, before any useEffect that uses verificationData!
  const [verificationData, setVerificationData] = useState<any>(null);

  // Now you can safely use verificationData in useEffect and elsewhere
  useEffect(() => {
    if (verificationData) {
      reset({
        title: verificationData.title || "",
        surname: verificationData.surname || "",
        firstname: verificationData.firstname || "",
        othername: verificationData.othername || "",
        contact: verificationData.phoneNumber || "",
        email: verificationData.email || "",
        dob: verificationData.dateOfBirth || "",
        sex: verificationData.sex || "",
        maritalStatus: verificationData.maritalStatus || "",
        stateorigin: verificationData.stateOfOrigin || "",
        lga: verificationData.lga || "",
        stateres: verificationData.stateOfResidence || "",
        address: verificationData.addressStateOfResidence || "",

        // Next of Kin fields
        nok_name: verificationData.nok_name || "",
        nok_relationship: verificationData.nok_relationship || "",
        nok_phone: verificationData.nok_phone || "",
        nok_address: verificationData.nok_address || "",
      });
    }
  }, [verificationData, reset]);

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    // Remove fields that are already filled in dbPersonalInfo
    const filtered = Object.fromEntries(
      Object.entries(data).filter(
        ([key, value]) => !dbPersonalInfo?.[key] || dbPersonalInfo[key] === ""
      )
    );
    // Add registrationId
    filtered.registrationId = formData.registrationId;
    handlePersonalInfoSubmit(filtered);
  };

  const [availableLgas, setAvailableLgas] = useState<string[]>([]);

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

  const [dbPersonalInfo, setDbPersonalInfo] = useState<any>(null);

  useEffect(() => {
    const registrationId = formData.registrationId;
    if (!registrationId) return;

    fetch(`/api/register/personal-info?registrationId=${registrationId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.data) setDbPersonalInfo(res.data);
      });
  }, [formData.registrationId]);

  useEffect(() => {
    const nin = formData.nin;
    if (!nin) return;
    fetch(`/api/verify/nin?nin=${nin}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.data) setVerificationData(res.data);
      });
  }, [formData.nin]);

  // Map NIN API fields to your form fields
  function mapNinDataToFormFields(ninData: any) {
    if (!ninData) return {};

    return {
      title: ninData.title || "",
      surname: ninData.surname || "",
      firstname: ninData.firstname || "",
      othername: ninData.middlename || "",
      contact: ninData.telephoneno || "",
      email: ninData.email || "",
      dob: ninData.birthdate || "",
      sex: ninData.gender || "",
      maritalStatus: ninData.maritalstatus || "",
      stateorigin: ninData.state_of_origin || "",
      lga: ninData.lga_origin || "",
      stateres: ninData.residence_state || "",
      address: ninData.residence_address || "",

      // Next of Kin fields
      nok_name: ninData.nok_name || "",
      nok_relationship: ninData.nok_relationship || "",
      nok_phone: ninData.nok_phone || "",
      nok_address: ninData.nok_address || "",
    };
  }

  //  Get merged NIN fields at the top of your component
  const ninFields = verificationData
    ? mapNinDataToFormFields(verificationData)
    : {};

  // Use both sources for auto-fill
  useEffect(() => {
    const ninFields = verificationData
      ? mapNinDataToFormFields(verificationData)
      : {};
    reset({
      title: dbPersonalInfo?.title || ninFields.title || "",
      surname: dbPersonalInfo?.surname || ninFields.surname || "",
      firstname: dbPersonalInfo?.firstname || ninFields.firstname || "",
      othername: dbPersonalInfo?.othername || ninFields.othername || "",
      contact: dbPersonalInfo?.phoneNumber || ninFields.contact || "",
      email: dbPersonalInfo?.email || ninFields.email || "",
      dob: dbPersonalInfo?.dateOfBirth || ninFields.dob || "",
      sex: dbPersonalInfo?.sex || ninFields.sex || "",
      maritalStatus:
        dbPersonalInfo?.maritalStatus || ninFields.maritalStatus || "",
      stateorigin: dbPersonalInfo?.stateOfOrigin || ninFields.stateorigin || "",
      lga: dbPersonalInfo?.lga || ninFields.lga || "",
      stateres: dbPersonalInfo?.stateOfResidence || ninFields.stateres || "",
      address:
        dbPersonalInfo?.addressStateOfResidence || ninFields.address || "",

      // Next of Kin Fields
      nok_name: dbPersonalInfo?.nok_name || ninFields.nok_name || "",
      nok_relationship:
        dbPersonalInfo?.nok_relationship || ninFields.nok_relationship || "",
      nok_phone: dbPersonalInfo?.nok_phone || ninFields.nok_phone || "",
      nok_address: dbPersonalInfo?.nok_address || ninFields.nok_address || "",
    });
  }, [dbPersonalInfo, verificationData, reset]);

  console.log(verifiedNIN);

  function convertDDMMYYYYToISO(dateStr: string | undefined | null): string {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return "";
    const [day, month, year] = parts;
    if (
      day.length !== 2 ||
      month.length !== 2 ||
      year.length !== 4 ||
      isNaN(Number(day)) ||
      isNaN(Number(month)) ||
      isNaN(Number(year))
    )
      return "";
    return `${year}-${month}-${day}`; // yyyy-mm-dd
  }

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
            {/* Title */}
            <Controller
              control={control}
              name="title"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={verifiedNIN.title}
                  disabled={!!dbPersonalInfo?.title || !!ninFields.title}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select title" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={verifiedNIN.title}>
                      {verifiedNIN.title}
                    </SelectItem>
                    <SelectItem value="mr">Mr</SelectItem>
                    <SelectItem value="mrs">Mrs</SelectItem>
                    <SelectItem value="miss">Miss</SelectItem>
                    <SelectItem value="dr">Dr</SelectItem>
                    <SelectItem value="prof">Prof</SelectItem>
                    <SelectItem value="chief">Chief</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.title && (
              <p className="text-red-500 text-sm">{errors.title.message}</p>
            )}
          </div>
          <div className="w-full">
            <Label htmlFor="Surname">Surname*</Label>
            <Input
              id="surname"
              {...register("surname")}
              value={verifiedNIN?.surname}
              disabled={!!dbPersonalInfo?.surname || !!ninFields.surname}
            />
            {errors.surname && (
              <p className="text-red-500 text-sm">{errors.surname.message}</p>
            )}
          </div>
        </div>

        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full">
            <Label htmlFor="firstname">First Name*</Label>
            <Input
              id="firstname"
              {...register("firstname")}
              value={verifiedNIN.firstname}
              disabled={!!dbPersonalInfo?.firstname || !!ninFields.firstname}
            />
            {errors.firstname && (
              <p className="text-red-500 text-sm">{errors.firstname.message}</p>
            )}
          </div>
          <div className="w-full">
            <Label htmlFor="othername">Other Name</Label>
            <Input
              id="othername"
              {...register("othername")}
              value={verifiedNIN.othername}
              disabled={!!dbPersonalInfo?.othername || !!ninFields.othername}
            />
          </div>
        </div>

        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full">
            <Label htmlFor="contact">Contact Phone Number*</Label>
            <Input
              id="contact"
              {...register("contact")}
              value={verifiedNIN?.telephoneno || ""}
              disabled={!!dbPersonalInfo?.phoneNumber || !!ninFields.contact}
            />
            {errors.contact && (
              <p className="text-red-500 text-sm">{errors.contact.message}</p>
            )}
          </div>
          <div className="w-full">
            <Label htmlFor="email">E-mail Address*</Label>
            <Input
              id="email"
              {...register("email")}
              value={verifiedNIN?.email || ""}
              disabled={!!dbPersonalInfo?.email || !!ninFields.email}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div className="w-full flex items-start justify-between gap-[30px]">
          <div className="w-full">
            <Label htmlFor="dob">Date of Birth</Label>
            <Input
              id="dob"
              type="date"
              {...register("dob")}
              value={convertDDMMYYYYToISO(verifiedNIN.birthdate)}
              disabled={!!dbPersonalInfo?.dateOfBirth || !!ninFields.dob}
            />

            {errors.dob && (
              <p className="text-red-500 text-sm">{errors.dob.message}</p>
            )}
          </div>
          <div className="w-full ">
            <Label htmlFor="sex">Sex*</Label>

            <Controller
              control={control}
              name="sex"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={
                    verifiedNIN.gender
                      ? verifiedNIN.gender === "m"
                        ? "male"
                        : "female"
                      : field.value
                  }
                  disabled={!!dbPersonalInfo?.sex || !!ninFields.sex}
                >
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
            {/* Marital Status */}
            <Controller
              control={control}
              name="maritalStatus"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={verifiedNIN.maritalstatus || field.value}
                  disabled={
                    !!dbPersonalInfo?.maritalStatus || !!ninFields.maritalStatus
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select marital status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={verifiedNIN.maritalstatus}>
                      {verifiedNIN.maritalstatus}
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.maritalStatus && (
              <p className="text-red-500 text-sm">
                {errors.maritalStatus.message}
              </p>
            )}
          </div>
          <div className="w-full ">
            <Label htmlFor="stateorigin">State of Origin*</Label>
            {/* State of Origin */}
            <Controller
              control={control}
              name="stateorigin"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={verifiedNIN.state_of_origin || field.value}
                  disabled={
                    !!dbPersonalInfo?.stateOfOrigin || !!ninFields.stateorigin
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={verifiedNIN.state_of_origin}>
                      {verifiedNIN.state_of_origin}
                    </SelectItem>
                    {nigerianStates.map((state) => (
                      <SelectItem key={state} value={state}>
                        {state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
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
            {/* LGA */}
            <Controller
              control={control}
              name="lga"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={verifiedNIN.birthlga || field.value}
                  disabled={!!dbPersonalInfo?.lga || !!ninFields.lga}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select LGA" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={verifiedNIN.birthlga}>
                      {verifiedNIN.birthlga}
                    </SelectItem>
                    {availableLgas.map((lga) => (
                      <SelectItem key={lga} value={lga}>
                        {lga}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.lga && (
              <p className="text-red-500 text-sm">{errors.lga.message}</p>
            )}
          </div>
          <div className="w-full ">
            <Label htmlFor="stateres">State of Residence*</Label>
            {/* State of Residence */}
            <Controller
              control={control}
              name="stateres"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={verifiedNIN.residence_state || field.value}
                  disabled={
                    !!dbPersonalInfo?.stateOfResidence || !!ninFields.stateres
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={verifiedNIN.residence_state}>
                      {verifiedNIN.residence_state}
                    </SelectItem>
                    {nigerianStates.map((state) => (
                      <SelectItem key={state} value={state}>
                        {state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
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
            value={verifiedNIN.residence_state || ""}
            disabled={
              !!dbPersonalInfo?.addressStateOfResidence || !!ninFields.address
            }
            className="w-full h-[90%] resize-none"
          />
          {errors.address && (
            <p className="text-red-500 text-sm">{errors.address.message}</p>
          )}
        </div>

        {/* NEXT OF KIN DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          {/* Next of Kin Name */}
          <div>
            <Label htmlFor="nok_name">Next of Kin Name*</Label>
            <Input
              id="nok_name"
              {...register("nok_name")}
              value={
                (verifiedNIN.nok_firstname &&
                  verifiedNIN.nok_middlename &&
                  verifiedNIN.nok_surname) ||
                ""
              }
            />
            {errors.nok_name && (
              <p className="text-red-500 text-sm">{errors.nok_name.message}</p>
            )}
          </div>

          {/* Next of Kin Relationship */}
          <div>
            <Label htmlFor="nok_relationship">Next of Kin Relationship*</Label>
            <select
              id="nok_relationship"
              {...register("nok_relationship")}
              defaultValue={dbPersonalInfo?.nok_relationship || ""}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="">Select relationship</option>
              <option value="Spouse">Spouse</option>
              <option value="Parent">Parent</option>
              <option value="Sibling">Sibling</option>
              <option value="Child">Child</option>
              <option value="Relative">Relative</option>
              <option value="Friend">Friend</option>
              <option value="Other">Other</option>
            </select>
            {errors.nok_relationship && (
              <p className="text-red-500 text-sm">
                {errors.nok_relationship.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          {/* Next of Kin Phone */}
          <div>
            <Label htmlFor="nok_phone">Next of Kin Phone*</Label>
            <Input
              id="nok_phone"
              {...register("nok_phone")}
              defaultValue={dbPersonalInfo?.nok_phone || ""}
            />
            {errors.nok_phone && (
              <p className="text-red-500 text-sm">{errors.nok_phone.message}</p>
            )}
          </div>

          {/* Next of Kin Address */}
          <div>
            <Label htmlFor="nok_address">Next of Kin Address*</Label>
            <Input
              id="nok_address"
              {...register("nok_address")}
              value={verifiedNIN.nok_address1 || ""}
            />
            {errors.nok_address && (
              <p className="text-red-500 text-sm">
                {errors.nok_address.message}
              </p>
            )}
          </div>
        </div>

        <Button type="submit" className="mt-3" onClick={stepThreeHandle}>
          {loading ? "Verifying..." : "Next"}
        </Button>
      </form>
    </section>
  );
}



