import { NextResponse } from "next/server";
import { prisma } from "@/lib/generated/prisma";
import { PrismaClient } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      registration_id,
      first_name,
      middle_name,
      last_name,
      gender,
      date_of_birth,
      phone_number,
      email,
      nationality,
      marital_status,
      address,

      // 👇 Next of kin fields
      nok_full_name,
      nok_relationship,
      nok_phone_number,
      nok_address,
    } = body;

    // Validate registration
    const registration = await prisma.registrations.findUnique({
      where: { id: registration_id },
    });

    if (!registration) {
      return NextResponse.json({ success: false, message: "Registration not found" }, { status: 404 });
    }

    // Upsert personal_info
    const info = await prisma.personal_info.upsert({
      where: { registration_id },
      update: {
        first_name,
        middle_name,
        last_name,
        gender,
        date_of_birth: new Date(date_of_birth),
        phone_number,
        email,
        nationality,
        marital_status,
        address,

        // 👇 Next of kin info
        nok_full_name,
        nok_relationship,
        nok_phone_number,
        nok_address,

        updated_at: new Date(),
      },
      create: {
        registration_id,
        first_name,
        middle_name,
        last_name,
        gender,
        date_of_birth: new Date(date_of_birth),
        phone_number,
        email,
        nationality,
        marital_status,
        address,

        // 👇 Next of kin info
        nok_full_name,
        nok_relationship,
        nok_phone_number,
        nok_address,
      },
    });

    // Update step
    await prisma.registrations.update({
      where: { id: registration_id },
      data: {
        current_step: "employment_info",
      },
    });

    return NextResponse.json({ success: true, message: "Personal info saved", data: info });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
