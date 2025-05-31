import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const resignations = await prisma.resignation.findMany()
  return NextResponse.json(resignations)
}