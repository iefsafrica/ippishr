import { NextResponse } from "next/server";
import { PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const accounts = await prisma.account.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(accounts);
  } catch (error) {
    console.error("GET /api/accounts error:", error);
    return NextResponse.json({ error: "Failed to fetch accounts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const newAccount = await prisma.account.create({
      data: {
        accountName: body.accountName,
        accountNumber: body.accountNumber,
        bankName: body.bankName,
        accountType: body.accountType,
        currency: body.currency,
        balance: body.balance,
        openingDate: new Date(body.openingDate || new Date()),
        status: body.status || "active",
        branchCode: body.branchCode,
        swiftCode: body.swiftCode,
        description: body.description,
      },
    });

    return NextResponse.json(newAccount);
  } catch (error) {
    console.error("POST /api/accounts error:", error);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
