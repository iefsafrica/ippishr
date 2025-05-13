import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    // Get the user session to check permissions
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the path from the query parameters
    const url = new URL(request.url)
    const path = url.searchParams.get("path")

    if (!path) {
      return NextResponse.json({ error: "Path parameter is required" }, { status: 400 })
    }

    // Connect to the database
    const sql = neon(process.env.DATABASE_URL!)

    // Try to fetch page info from the database
    const pageInfoResult = await sql`
      SELECT * FROM admin_page_info 
      WHERE path = ${path}
      LIMIT 1
    `.catch(() => null)

    // If the table doesn't exist or there's no matching page info, return default
    if (!pageInfoResult || pageInfoResult.length === 0) {
      return NextResponse.json(getDefaultPageInfo(path))
    }

    return NextResponse.json({
      title: pageInfoResult[0].title,
      description: pageInfoResult[0].description,
    })
  } catch (error) {
    console.error("Error fetching page info:", error)
    return NextResponse.json({ error: "Failed to fetch page info" }, { status: 500 })
  }
}

// Get default page info based on path
function getDefaultPageInfo(path: string) {
  // Default page titles and descriptions
  const pageMap: Record<string, { title: string; description?: string }> = {
    "/admin": {
      title: "Dashboard",
      description: "Integrated Personnel and Payroll Information System",
    },
    "/admin/employees": {
      title: "Employees",
      description: "Manage employee records and information",
    },
    "/admin/pending": {
      title: "Pending Registrations",
      description: "Review and approve employee registration requests",
    },
    "/admin/documents": {
      title: "Documents",
      description: "Manage employee documents and verification",
    },
    "/admin/reports": {
      title: "Reports",
      description: "Generate and view system reports",
    },
    "/admin/settings": {
      title: "Settings",
      description: "Configure system settings and preferences",
    },
    "/admin/backup": {
      title: "Backup & Restore",
      description: "Manage database backups and restoration",
    },
    "/admin/import": {
      title: "Import Data",
      description: "Import employee data from external sources",
    },
    "/admin/diagnostics": {
      title: "Diagnostics",
      description: "System diagnostics and troubleshooting tools",
    },
  }

  // Check if we have a predefined page info
  if (pageMap[path]) {
    return pageMap[path]
  }

  // For paths with patterns like /admin/hr-reports/*
  if (path.startsWith("/admin/hr-reports")) {
    return {
      title: "HR Reports",
      description: "Human Resources reporting and analytics",
    }
  }

  if (path.startsWith("/admin/core-hr")) {
    return {
      title: "Core HR",
      description: "Core Human Resources management functions",
    }
  }

  if (path.startsWith("/admin/performance")) {
    return {
      title: "Performance",
      description: "Employee performance tracking and evaluation",
    }
  }

  if (path.startsWith("/admin/timesheets")) {
    return {
      title: "Timesheets",
      description: "Employee attendance and time tracking",
    }
  }

  // Extract the last part of the path and capitalize it for a generic title
  const segments = path.split("/")
  const lastSegment = segments[segments.length - 1]
  const title = lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1).replace(/-/g, " ")

  return {
    title,
    description: "Integrated Personnel and Payroll Information System",
  }
}
