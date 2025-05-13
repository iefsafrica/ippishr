import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import setupAdminSystem from "@/scripts/setup-admin-system"

export async function POST(request: Request) {
  try {
    // Get the user session to check permissions
    const session = await getServerSession(authOptions)

    if (!session || !session.user || session.user.role !== "superadmin") {
      return NextResponse.json({ error: "Unauthorized. Only superadmins can perform this action." }, { status: 401 })
    }

    // Run the setup script
    await setupAdminSystem()

    return NextResponse.json({
      success: true,
      message: "Admin system set up successfully",
    })
  } catch (error) {
    console.error("Error setting up admin system:", error)
    return NextResponse.json({ error: "Failed to set up admin system" }, { status: 500 })
  }
}
