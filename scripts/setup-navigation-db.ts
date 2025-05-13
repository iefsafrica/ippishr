import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

async function setupNavigationDb() {
  try {
    console.log("Setting up navigation database...")

    // Connect to the database
    const sql = neon(process.env.DATABASE_URL!)

    // Read the SQL schema file
    const schemaPath = path.join(process.cwd(), "database", "navigation-schema.sql")
    const schema = fs.readFileSync(schemaPath, "utf8")

    // Execute the schema
    await sql.query(schema)
    console.log("Navigation schema created successfully")

    // Check if we already have navigation items
    const existingItems = await sql`SELECT COUNT(*) FROM admin_navigation_items`

    if (Number.parseInt(existingItems[0].count) > 0) {
      console.log("Navigation items already exist, skipping seeding")
      return
    }

    // Seed the navigation items
    console.log("Seeding navigation items...")

    // Insert main navigation items first (without parent_id)
    await seedMainNavigationItems(sql)

    // Then insert submenu items with parent_id references
    await seedSubmenuItems(sql)

    console.log("Navigation items seeded successfully")
  } catch (error) {
    console.error("Error setting up navigation database:", error)
    throw error
  }
}

async function seedMainNavigationItems(sql: any) {
  const mainItems = [
    {
      title: "Dashboard",
      href: "/admin",
      icon_name: "LayoutDashboard",
      display_order: 1,
      category: "main",
    },
    {
      title: "Employees List",
      href: "/admin/employees",
      icon_name: "Users",
      display_order: 2,
      category: "main",
    },
    {
      title: "Pending Employees",
      href: "/admin/pending",
      icon_name: "UserCheck",
      display_order: 3,
      category: "main",
    },
    {
      title: "Import Employees",
      href: "/admin/import",
      icon_name: "Upload",
      display_order: 4,
      category: "main",
    },
    {
      title: "Core HR",
      href: "/admin/core-hr",
      icon_name: "UserCog",
      display_order: 5,
      category: "main",
    },
    {
      title: "Performance",
      href: "/admin/performance",
      icon_name: "BarChart2",
      display_order: 6,
      category: "main",
    },
    {
      title: "Timesheets",
      href: "/admin/timesheets",
      icon_name: "Clock",
      display_order: 7,
      category: "main",
    },
    {
      title: "HR Calendar",
      href: "/admin/hr-calendar",
      icon_name: "Calendar",
      display_order: 8,
      category: "main",
    },
    {
      title: "HR Reports",
      href: "/admin/hr-reports",
      icon_name: "FileText",
      display_order: 9,
      category: "main",
    },
    {
      title: "Recruitment",
      href: "/admin/recruitment",
      icon_name: "UserPlus",
      display_order: 10,
      category: "main",
    },
    {
      title: "Training",
      href: "/admin/training",
      icon_name: "GraduationCap",
      display_order: 11,
      category: "main",
    },
    {
      title: "Events & Meetings",
      href: "/admin/events-meetings",
      icon_name: "CalendarIcon",
      display_order: 12,
      category: "main",
    },
    {
      title: "Payroll",
      href: "/admin/payroll",
      icon_name: "DollarSign",
      display_order: 13,
      category: "main",
    },
    {
      title: "Project Management",
      href: "/admin/project-management",
      icon_name: "Briefcase",
      display_order: 14,
      category: "main",
    },
    {
      title: "Support Tickets",
      href: "/admin/support-tickets",
      icon_name: "LifeBuoy",
      display_order: 15,
      category: "main",
    },
    {
      title: "Finance",
      href: "/admin/finance",
      icon_name: "PieChart",
      display_order: 16,
      category: "main",
    },
    {
      title: "Assets",
      href: "/admin/assets",
      icon_name: "Database",
      display_order: 17,
      category: "main",
    },
    {
      title: "File Manager",
      href: "/admin/file-manager",
      icon_name: "FolderOpen",
      display_order: 18,
      category: "main",
    },
    {
      title: "Diagnostics",
      href: "/admin/diagnostics",
      icon_name: "ServerCrash",
      display_order: 19,
      category: "main",
    },
    {
      title: "Documents",
      href: "/admin/documents",
      icon_name: "FileSpreadsheet",
      display_order: 20,
      category: "main",
    },
    {
      title: "Reports",
      href: "/admin/reports",
      icon_name: "ClipboardList",
      display_order: 21,
      category: "main",
    },
    {
      title: "Settings",
      href: "/admin/settings",
      icon_name: "Settings",
      display_order: 22,
      category: "main",
    },
    {
      title: "Backup Database",
      href: "/admin/backup",
      icon_name: "Save",
      display_order: 23,
      category: "main",
    },
    // System setup items
    {
      title: "Database Setup",
      href: "/admin/setup",
      icon_name: "Database",
      display_order: 1,
      category: "system",
    },
    {
      title: "Users Setup",
      href: "/admin/users-setup",
      icon_name: "Users",
      display_order: 2,
      category: "system",
    },
  ]

  for (const item of mainItems) {
    await sql`
      INSERT INTO admin_navigation_items 
        (title, href, icon_name, display_order, category)
      VALUES 
        (${item.title}, ${item.href}, ${item.icon_name}, ${item.display_order}, ${item.category})
    `
  }
}

async function seedSubmenuItems(sql: any) {
  // Get parent IDs
  const parents = await sql`
    SELECT id, title FROM admin_navigation_items WHERE parent_id IS NULL
  `

  // Create a map of parent titles to IDs
  const parentMap = parents.reduce((map: any, parent: any) => {
    map[parent.title] = parent.id
    return map
  }, {})

  // Core HR submenu
  const coreHrSubmenu = [
    { title: "Promotion", href: "/admin/core-hr/promotion", display_order: 1 },
    { title: "Award", href: "/admin/core-hr/award", display_order: 2 },
    { title: "Transfer", href: "/admin/core-hr/transfer", display_order: 3 },
    { title: "Resignations", href: "/admin/core-hr/resignations", display_order: 4 },
    { title: "Complaints", href: "/admin/core-hr/complaints", display_order: 5 },
    { title: "Warnings", href: "/admin/core-hr/warnings", display_order: 6 },
    { title: "Terminations", href: "/admin/core-hr/terminations", display_order: 7 },
  ]

  for (const item of coreHrSubmenu) {
    await sql`
      INSERT INTO admin_navigation_items 
        (title, href, parent_id, display_order, category)
      VALUES 
        (${item.title}, ${item.href}, ${parentMap["Core HR"]}, ${item.display_order}, 'main')
    `
  }

  // Performance submenu
  const performanceSubmenu = [
    { title: "Goal Type", href: "/admin/performance/goal-type", display_order: 1 },
    { title: "Goal Tracking", href: "/admin/performance/goal-tracking", display_order: 2 },
    { title: "Indicator", href: "/admin/performance/indicator", display_order: 3 },
    { title: "Appraisal", href: "/admin/performance/appraisal", display_order: 4 },
  ]

  for (const item of performanceSubmenu) {
    await sql`
      INSERT INTO admin_navigation_items 
        (title, href, parent_id, display_order, category)
      VALUES 
        (${item.title}, ${item.href}, ${parentMap["Performance"]}, ${item.display_order}, 'main')
    `
  }

  // Add other submenus similarly...
  // Timesheets submenu
  const timesheetsSubmenu = [
    { title: "Attendances", href: "/admin/timesheets/attendances", display_order: 1 },
    { title: "Date Wise Attendances", href: "/admin/timesheets/date-wise-attendances", display_order: 2 },
    { title: "Monthly Attendances", href: "/admin/timesheets/monthly-attendances", display_order: 3 },
    { title: "Update Attendances", href: "/admin/timesheets/update-attendances", display_order: 4 },
    { title: "Import Attendances", href: "/admin/timesheets/import-attendances", display_order: 5 },
    { title: "Office Shift", href: "/admin/timesheets/office-shift", display_order: 6 },
    { title: "Manage Holiday", href: "/admin/timesheets/manage-holiday", display_order: 7 },
    { title: "Manage Leaves", href: "/admin/timesheets/manage-leaves", display_order: 8 },
  ]

  for (const item of timesheetsSubmenu) {
    await sql`
      INSERT INTO admin_navigation_items 
        (title, href, parent_id, display_order, category)
      VALUES 
        (${item.title}, ${item.href}, ${parentMap["Timesheets"]}, ${item.display_order}, 'main')
    `
  }

  // Continue with other submenus...
}

// Execute if this file is run directly
if (require.main === module) {
  setupNavigationDb()
    .then(() => {
      console.log("Navigation database setup completed")
      process.exit(0)
    })
    .catch((error) => {
      console.error("Navigation database setup failed:", error)
      process.exit(1)
    })
}

export default setupNavigationDb
