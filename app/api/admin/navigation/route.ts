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

    // Connect to the database
    const sql = neon(process.env.DATABASE_URL!)

    // Fetch navigation items from the database if they exist
    const navItemsResult = await sql`
      SELECT * FROM admin_navigation_items 
      ORDER BY display_order ASC
    `.catch(() => null)

    // If the table doesn't exist or there's an error, return default navigation
    if (!navItemsResult) {
      return NextResponse.json({
        items: getDefaultNavigation(session.user.role as string),
      })
    }

    // Process the navigation items from the database
    const navItems = processNavigationItems(navItemsResult, session.user.role as string)

    return NextResponse.json({ items: navItems })
  } catch (error) {
    console.error("Error fetching navigation:", error)
    return NextResponse.json({ error: "Failed to fetch navigation data" }, { status: 500 })
  }
}

// Process navigation items from the database
function processNavigationItems(items: any[], userRole: string) {
  // Filter items based on user role permissions
  const filteredItems = items.filter((item) => {
    // If required_role is null, everyone can see it
    if (!item.required_role) return true

    // Check if user has the required role
    const requiredRoles = item.required_role.split(",")
    return requiredRoles.includes(userRole)
  })

  // Build the navigation tree
  const rootItems = filteredItems.filter((item) => !item.parent_id)

  // Add children to each root item
  rootItems.forEach((item) => {
    const children = filteredItems.filter((child) => child.parent_id === item.id)
    if (children.length > 0) {
      item.submenu = children.map((child) => ({
        title: child.title,
        href: child.href,
        icon: child.icon,
        category: child.category,
      }))
    }
  })

  return rootItems.map((item) => ({
    title: item.title,
    href: item.href,
    icon: item.icon_name, // This will be converted to an icon component on the client
    submenu: item.submenu,
    category: item.category,
  }))
}

// Default navigation items if database table doesn't exist
function getDefaultNavigation(userRole: string) {
  const defaultItems = [
    {
      title: "Dashboard",
      href: "/admin",
      icon_name: "LayoutDashboard",
      category: "main",
    },
    {
      title: "Employees List",
      href: "/admin/employees",
      icon_name: "Users",
      category: "main",
    },
    {
      title: "Pending Employees",
      href: "/admin/pending",
      icon_name: "UserCheck",
      category: "main",
    },
    {
      title: "Import Employees",
      href: "/admin/import",
      icon_name: "Upload",
      category: "main",
    },
    {
      title: "Core HR",
      href: "/admin/core-hr",
      icon_name: "UserCog",
      category: "main",
      submenu: [
        {
          title: "Promotion",
          href: "/admin/core-hr/promotion",
          category: "main",
        },
        {
          title: "Award",
          href: "/admin/core-hr/award",
          category: "main",
        },
        {
          title: "Transfer",
          href: "/admin/core-hr/transfer",
          category: "main",
        },
        {
          title: "Resignations",
          href: "/admin/core-hr/resignations",
          category: "main",
        },
        {
          title: "Complaints",
          href: "/admin/core-hr/complaints",
          category: "main",
        },
        {
          title: "Warnings",
          href: "/admin/core-hr/warnings",
          category: "main",
        },
        {
          title: "Terminations",
          href: "/admin/core-hr/terminations",
          category: "main",
        },
      ],
    },
    {
      title: "Performance",
      href: "/admin/performance",
      icon_name: "BarChart2",
      category: "main",
      submenu: [
        {
          title: "Goal Type",
          href: "/admin/performance/goal-type",
          category: "main",
        },
        {
          title: "Goal Tracking",
          href: "/admin/performance/goal-tracking",
          category: "main",
        },
        {
          title: "Indicator",
          href: "/admin/performance/indicator",
          category: "main",
        },
        {
          title: "Appraisal",
          href: "/admin/performance/appraisal",
          category: "main",
        },
      ],
    },
    {
      title: "Timesheets",
      href: "/admin/timesheets",
      icon_name: "Clock",
      category: "main",
      submenu: [
        {
          title: "Attendances",
          href: "/admin/timesheets/attendances",
          category: "main",
        },
        {
          title: "Date Wise Attendances",
          href: "/admin/timesheets/date-wise-attendances",
          category: "main",
        },
        {
          title: "Monthly Attendances",
          href: "/admin/timesheets/monthly-attendances",
          category: "main",
        },
        {
          title: "Update Attendances",
          href: "/admin/timesheets/update-attendances",
          category: "main",
        },
        {
          title: "Import Attendances",
          href: "/admin/timesheets/import-attendances",
          category: "main",
        },
        {
          title: "Office Shift",
          href: "/admin/timesheets/office-shift",
          category: "main",
        },
        {
          title: "Manage Holiday",
          href: "/admin/timesheets/manage-holiday",
          category: "main",
        },
        {
          title: "Manage Leaves",
          href: "/admin/timesheets/manage-leaves",
          category: "main",
        },
      ],
    },
    {
      title: "HR Calendar",
      href: "/admin/hr-calendar",
      icon_name: "Calendar",
      category: "main",
    },
    {
      title: "HR Reports",
      href: "/admin/hr-reports",
      icon_name: "FileText",
      category: "main",
      submenu: [
        {
          title: "Attendance",
          href: "/admin/hr-reports/attendance",
          category: "main",
        },
        {
          title: "Training",
          href: "/admin/hr-reports/training",
          category: "main",
        },
        {
          title: "Project",
          href: "/admin/hr-reports/project",
          category: "main",
        },
        {
          title: "Task",
          href: "/admin/hr-reports/task",
          category: "main",
        },
        {
          title: "Employees",
          href: "/admin/hr-reports/employees",
          category: "main",
        },
        {
          title: "Account",
          href: "/admin/hr-reports/account",
          category: "main",
        },
      ],
    },
    {
      title: "Recruitment",
      href: "/admin/recruitment",
      icon_name: "UserPlus",
      category: "main",
      submenu: [
        {
          title: "Job Post",
          href: "/admin/recruitment/job-post",
          category: "main",
        },
        {
          title: "Job Candidates",
          href: "/admin/recruitment/job-candidates",
          category: "main",
        },
        {
          title: "Job Interview",
          href: "/admin/recruitment/job-interview",
          category: "main",
        },
        {
          title: "CMS",
          href: "/admin/recruitment/cms",
          category: "main",
        },
      ],
    },
    {
      title: "Training",
      href: "/admin/training",
      icon_name: "GraduationCap",
      category: "main",
      submenu: [
        {
          title: "Training List",
          href: "/admin/training/list",
          category: "main",
        },
        {
          title: "Trainers",
          href: "/admin/training/trainers",
          category: "main",
        },
        {
          title: "Training Type",
          href: "/admin/training/type",
          category: "main",
        },
      ],
    },
    {
      title: "Events & Meetings",
      href: "/admin/events-meetings",
      icon_name: "CalendarIcon",
      category: "main",
      submenu: [
        {
          title: "Events",
          href: "/admin/events-meetings/events",
          category: "main",
        },
        {
          title: "Meetings",
          href: "/admin/events-meetings/meetings",
          category: "main",
        },
      ],
    },
    {
      title: "Payroll",
      href: "/admin/payroll",
      icon_name: "DollarSign",
      category: "main",
      submenu: [
        {
          title: "New Payment",
          href: "/admin/payroll/new-payment",
          category: "main",
        },
        {
          title: "Payment History",
          href: "/admin/payroll/payment-history",
          category: "main",
        },
        {
          title: "Payslip",
          href: "/admin/payroll/payslip",
          category: "main",
        },
      ],
    },
    {
      title: "Project Management",
      href: "/admin/project-management",
      icon_name: "Briefcase",
      category: "main",
      submenu: [
        {
          title: "Projects",
          href: "/admin/project-management/projects",
          category: "main",
        },
        {
          title: "Tasks",
          href: "/admin/project-management/tasks",
          category: "main",
        },
        {
          title: "Clients",
          href: "/admin/project-management/client",
          category: "main",
        },
        {
          title: "Invoice",
          href: "/admin/project-management/invoice",
          category: "main",
        },
        {
          title: "Tax Type",
          href: "/admin/project-management/tax-type",
          category: "main",
        },
      ],
    },
    {
      title: "Support Tickets",
      href: "/admin/support-tickets",
      icon_name: "LifeBuoy",
      category: "main",
      submenu: [
        {
          title: "All Tickets",
          href: "/admin/support-tickets/all-tickets",
          category: "main",
        },
        {
          title: "My Tickets",
          href: "/admin/support-tickets/my-tickets",
          category: "main",
        },
        {
          title: "Knowledge Base",
          href: "/admin/support-tickets/knowledge-base",
          category: "main",
        },
        {
          title: "Reports",
          href: "/admin/support-tickets/reports",
          category: "main",
        },
      ],
    },
    {
      title: "Finance",
      href: "/admin/finance",
      icon_name: "PieChart",
      category: "main",
      submenu: [
        {
          title: "Accounts List",
          href: "/admin/finance/accounts-list",
          category: "main",
        },
        {
          title: "Account Balances",
          href: "/admin/finance/account-balances",
          category: "main",
        },
        {
          title: "Deposit",
          href: "/admin/finance/deposit",
          category: "main",
        },
        {
          title: "Expense",
          href: "/admin/finance/expense",
          category: "main",
        },
        {
          title: "Payee",
          href: "/admin/finance/payee",
          category: "main",
        },
        {
          title: "Payer",
          href: "/admin/finance/payer",
          category: "main",
        },
      ],
    },
    {
      title: "Assets",
      href: "/admin/assets",
      icon_name: "Database",
      category: "main",
      submenu: [
        {
          title: "Assets List",
          href: "/admin/assets/list",
          category: "main",
        },
        {
          title: "Category",
          href: "/admin/assets/category",
          category: "main",
        },
        {
          title: "Maintenance",
          href: "/admin/assets/maintenance",
          category: "main",
        },
      ],
    },
    {
      title: "File Manager",
      href: "/admin/file-manager",
      icon_name: "FolderOpen",
      category: "main",
      submenu: [
        {
          title: "Dashboard",
          href: "/admin/file-manager/dashboard",
          category: "main",
        },
        {
          title: "Official Documents",
          href: "/admin/file-manager/official-documents",
          category: "main",
        },
        {
          title: "Configuration",
          href: "/admin/file-manager/configuration",
          category: "main",
        },
      ],
    },
    {
      title: "Diagnostics",
      href: "/admin/diagnostics",
      icon_name: "ServerCrash",
      category: "main",
    },
    {
      title: "Documents",
      href: "/admin/documents",
      icon_name: "FileSpreadsheet",
      category: "main",
    },
    {
      title: "Reports",
      href: "/admin/reports",
      icon_name: "ClipboardList",
      category: "main",
    },
    {
      title: "Settings",
      href: "/admin/settings",
      icon_name: "Settings",
      category: "main",
    },
    {
      title: "Backup Database",
      href: "/admin/backup",
      icon_name: "Save",
      category: "main",
    },
    // System setup items
    {
      title: "Database Setup",
      href: "/admin/setup",
      icon_name: "Database",
      category: "system",
    },
    {
      title: "Users Setup",
      href: "/admin/users-setup",
      icon_name: "Users",
      category: "system",
    },
  ]

  // Filter based on role if needed
  if (userRole === "superadmin") {
    return defaultItems
  } else if (userRole === "admin") {
    // Remove some sensitive items for regular admins
    return defaultItems.filter((item) => !["Database Setup", "Users Setup"].includes(item.title))
  } else {
    // For viewers, remove management capabilities
    return defaultItems.filter(
      (item) => !["Database Setup", "Users Setup", "Backup Database", "Settings"].includes(item.title),
    )
  }
}
