import { type NextRequest, NextResponse } from "next/server";
import { verifyNIN } from "@/lib/verification-service";
import { prisma } from "@/lib/prisma";

const NIN_REGEX = /^\d{11}$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nin = typeof body.nin === "string" ? body.nin.trim() : "";

    // Validate NIN format
    if (!NIN_REGEX.test(nin)) {
      return errorResponse("NIN must be exactly 11 digits.", 400);
    }

    // Call external verification service
    const result = await verifyNIN(nin);

    if (!result || typeof result.verified !== "boolean") {
      return errorResponse("Invalid response from verification service.", 502);
    }

    const data = result.data ?? {};
    const verificationFields = result.verified ? extractVerificationFields(data) : {};

    // Find latest registration by NIN
    let existingRegistration = await prisma.registrations.findFirst({
      where: { nin },
      orderBy: { created_at: "desc" },
      select: { id: true },
    });
    

    if (!existingRegistration) {
      // Generate registration_Id in the format IPPIS-XXXXXX-YYYY
      function generateRegistrationId() {
        const part1 = Math.floor(100000 + Math.random() * 900000); // 6 digits
        const part2 = Math.floor(1000 + Math.random() * 9000);     // 4 digits
        return `IPPIS-${part1}-${part2}`;
      }
      const registration_Id = generateRegistrationId();

      // Create new registration
      const newRegistration = await prisma.registrations.create({
        data: {
          registration_Id,
          nin,
          status: "draft",
          current_step: "verification",
          created_at: new Date(),
          updated_at: new Date(),
        },
        select: { id: true },
      });
      existingRegistration = newRegistration;
    }

    // Helper: Remove undefined fields and fields not in schema
    function cleanPayload<T extends Record<string, any>>(payload: T): Partial<T> {
      const cleaned: Partial<T> = {};
      for (const key in payload) {
        if (
          payload[key] !== undefined &&
          key !== "message" &&
          key !== "data"
        ) {
          cleaned[key] = payload[key];
        }
      }
      return cleaned;
    }

    const updatePayload = cleanPayload({
      ...verificationFields,
      updatedAt: new Date(),
    });

    // Upsert the verification data
    let createPayload: any = { 
      nin, 
      ...updatePayload, 
      registration_id: existingRegistration.id // <-- Use the integer PK
    };

    console.log("createPayload:", JSON.stringify(createPayload, null, 2));

    const savedVerification = await prisma.verificationData.upsert({
      where: { nin },
      update: updatePayload,
      create: createPayload,
    });

    return NextResponse.json({
      success: true,
      verified: result.verified,
      message: result.message ?? "Verification completed",
      data,
      verificationId: savedVerification.id,
    });

  } catch (err) {
    console.error("NIN verification error:", err);
    if (err instanceof Error) {
      console.error("Full error:", err.stack);
    }
    const msg = err instanceof Error ? err.message : "Unexpected error";
    return errorResponse("Verification failed", 500, msg);
  }
}


// Helper: Error Response Builder
function errorResponse(message: string, status: number, errorDetail?: string) {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(errorDetail && { error: errorDetail }),
    },
    { status }
  );
}

// Helper: Field Mapper
function extractVerificationFields(data: Record<string, any>) {
  return {
    vnin: data.vnin,
    title: data.title,
    surname: data.surname,
    firstname: data.firstname,
    middlename: data.middlename,
    email: data.email,
    gender: data.gender,
    state_of_origin: data.stateOfOrigin,
    religion: data.religion,
    profession: data.profession,
    residence_address: data.residenceAddress,
    residence_lga: data.residenceLga,
    residence_state: data.residenceState,
    nok_surname: data.nokSurname,
    nok_lga: data.nokLga,
    nok_state: data.nokState,
    nok_town: data.nokTown,
    maiden_name: data.maidenName,
    tracking_id: data.trackingId,
    birthcountry: data.birthCountry,
    birthdate: data.birthDate,
    birthlga: data.birthLga,
    birthstate: data.birthState,
    central_iD: data.centralId,
    educationallevel: data.educationalLevel,
    employmentstatus: data.employmentStatus,
    heigth: data.height,
    lga_origin: data.lgaOrigin,
    maritalstatus: data.maritalStatus,
    nok_address1: data.nokAddress1,
    nok_address2: data.nokAddress2,
    nok_firstname: data.nokFirstname,
    nok_middlename: data.nokMiddlename,
    nok_postalcode: data.nokPostalcode,
    nspokenlang: data.nspokenLang,
    ospokenlang: data.ospokenLang,
    pfirstname: data.pfirstname,
    photo: data.photo,
    pmiddlename: data.pmiddlename,
    psurname: data.psurname,
    residence_AdressLine1: data.residenceAddressLine1,
    residence_Town: data.residenceTown,
    residencestatus: data.residenceStatus,
    self_origin_lga: data.selfOriginLga,
    self_origin_place: data.selfOriginPlace,
    self_origin_state: data.selfOriginState,
    signature: data.signature,
    spoken_language: data.spokenLanguage,
    telephoneno: data.telephoneNo,
    userid: data.userId,
  };
}
