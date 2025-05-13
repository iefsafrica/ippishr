import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

async function setupPageInfoDb() {
  try {
    console.log("Setting up page info database...")

    // Connect to the database
    const sql = neon(process.env.DATABASE_URL!)

    // Read the SQL schema file
    const schemaPath = path.join(process.cwd(), "database", "page-info-schema.sql")
    const schema = fs.readFileSync(schemaPath, "utf8")

    // Execute the schema
    await sql.query(schema)
    console.log("Page info schema created successfully")

    // Check if we already have page info entries
    const existingItems = await sql`SELECT COUNT(*) FROM admin_page_info`

    if (Number.parseInt(existingItems[0].count) > 0) {
      console.log("Page info entries already exist, skipping seeding")
      return
    }

    // Seed the page info entries
    console.log("Seeding page info entries...")

    const pageInfoEntries = [
      {
        path: "/admin",
        title: "Dashboard",
        description: "Integrated Personnel and Payroll Information System",
        icon_name: "LayoutDashboard",
      },
      {
        path: "/admin/employees",
        title: "Employees",
        description: "Manage employee records and information",
        icon_name: "Users",
      },
      {
        path: "/admin/pending",
        title: "Pending Registrations",
        description: "Review and approve employee registration requests",
        icon_name: "UserCheck",
      },
      {
        path: "/admin/documents",
        title: "Documents",
        description: "Manage employee documents and verification",
        icon_name: "FileSpreadsheet",
      },
      {
        path: "/admin/reports",
        title: "Reports",
        description: "Generate and view system reports",
        icon_name: "ClipboardList",
      },
      {
        path: "/admin/settings",
        title: "Settings",
        description: "Configure system settings and preferences",
        icon_name: "Settings",
      },
      {
        path: "/admin/backup",
        title: "Backup & Restore",
        description: "Manage database backups and restoration",
        icon_name: "Save",
      },
      {
        path: "/admin/import",
        title: "Import Data",
        description: "Import employee data from external sources",
        icon_name: "Upload",
      },
      {
        path: "/admin/diagnostics",
        title: "Diagnostics",
        description: "System diagnostics and troubleshooting tools",
        icon_name: "ServerCrash",
      },
      {
        path: "/admin/hr-reports",
        title: "HR Reports",
        description: "Human Resources reporting and analytics",
        icon_name: "FileText",
      },
      {
        path: "/admin/core-hr",
        title: "Core HR",
        description: "Core Human Resources management functions",
        icon_name: "UserCog",
      },
      {
        path: "/admin/performance",
        title: "Performance",
        description: "Employee performance tracking and evaluation",
        icon_name: "BarChart2",
      },
      {
        path: "/admin/timesheets",
        title: "Timesheets",
        description: "Employee attendance and time tracking",
        icon_name: "Clock",
      },
    ]

    for (const entry of pageInfoEntries) {
      await sql`
        INSERT INTO admin_page_info 
          (path, title, description, icon_name)
        VALUES 
          (${entry.path}, ${entry.title}, ${entry.description}, ${entry.icon_name})
      `
    }

    console.log("Page info entries seeded successfully")
  } catch (error) {
    console.error("Error setting up page info database:", error)
    throw error
  }
}

// Execute if this file is run directly
if (require.main === module) {
  setupPageInfoDb()
    .then(() => {
      console.log("Page info database setup completed")
      process.exit(0)
    })
    .catch((error) => {
      console.error("Page info database setup failed:", error)
      process.exit(1)
    })
}

export default setupPageInfoDb
