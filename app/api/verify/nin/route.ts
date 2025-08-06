import { type NextRequest, NextResponse } from "next/server";
import { verifyNIN } from "@/lib/verification-service";

interface VerifyNINResponse {
  verified: boolean;
  message: string;
  data?: any;
}

const NIN_REGEX = /^\d{11}$/;

export async function POST(request: NextRequest) {
  try {
    const { nin } = await request.json();
    const cleanedNIN = typeof nin === "string" ? nin.trim() : "";

    if (!NIN_REGEX.test(cleanedNIN)) {
      return respondWithError("NIN must be exactly 11 digits.", 400);
    }

    const result = await verifyNIN(cleanedNIN) as VerifyNINResponse;

    if (!result || typeof result.verified !== "boolean") {
      return respondWithError("Invalid response from verification service.", 502);
    }

    return NextResponse.json({
      success: true,
      verified: result.verified,
      message: result.message ?? "Verification completed",
      data: result.data ?? null,
    });
  } catch (error) {
    console.error("NIN verification error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unexpected error";
    return respondWithError("Verification failed", 500, errorMessage);
  }
}


function respondWithError(message: string, status: number, error?: string) {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(error && { error }),
    },
    { status }
  );
}
