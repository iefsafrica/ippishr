"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useMobile } from "@/hooks/use-mobile"
import {
  Users,
  FileText,
  Settings,
  Database,
  Upload,
  BarChart3,
  ChevronRight,
  Menu,
  X,
  Calendar,
  Award,
  Clock,
  Briefcase,
  LineChart,
  Building,
  HelpCircle,
  FileStack,
  Wallet,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { useState } from "react"

// Define the sidebar navigation items
const sidebarItems = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: BarChart3,
  },
  {
    title: "Employees",
    href: "/admin/employees",
    icon: Users,
  },
  {
    title: "Pending",
    href: "/admin/pending",
    icon: Clock,
  },
  {
    title: "Documents",
    href: "/admin/documents",
    icon: FileText,
  },
  {
    title: "Reports",
    href: "/admin/reports",
    icon: BarChart3,
  },
  {
    title: "HR Calendar",
    href: "/admin/hr-calendar",
    icon: Calendar,
  },
  {
    title: "Core HR",
    icon: Award,
    submenu: [
      { title: "Award", href: "/admin/core-hr/award" },
      { title: "Travel", href: "/admin/core-hr/travel" },
      { title: "Transfer", href: "/admin/core-hr/transfer" },
      { title: "Promotion", href: "/admin/core-hr/promotion" },
      { title: "Complaints", href: "/admin/core-hr/complaints" },
      { title: "Warnings", href: "/admin/core-hr/warnings" },
      { title: "Terminations", href: "/admin/core-hr/terminations" },
    ],
  },
  {
    title: "Performance",
    icon: LineChart,
    submenu: [
      { title: "Goal Type", href: "/admin/performance/goal-type" },
      { title: "Goal Tracking", href: "/admin/performance/goal-tracking" },
      { title: "Indicator", href: "/admin/performance/indicator" },
      { title: "Appraisal", href: "/admin/performance/appraisal" },
    ],
  },
  {
    title: "Timesheets",
    icon: Clock,
    submenu: [
      { title: "Attendances", href: "/admin/timesheets/attendances" },
      { title: "Date Wise", href: "/admin/timesheets/date-wise-attendances" },
      { title: "Monthly", href: "/admin/timesheets/monthly-attendances" },
      { title: "Update", href: "/admin/timesheets/update-attendances" },
      { title: "Import", href: "/admin/timesheets/import-attendances" },
      { title: "Office Shift", href: "/admin/timesheets/office-shift" },
      { title: "Manage Holiday", href: "/admin/timesheets/manage-holiday" },
      { title: "Manage Leaves", href: "/admin/timesheets/manage-leaves" },
    ],
  },
  {
    title: "Recruitment",
    icon: Briefcase,
    submenu: [
      { title: "Job Post", href: "/admin/recruitment/job-post" },
      { title: "CMS", href: "/admin/recruitment/cms" },
      { title: "Job Candidates", href: "/admin/recruitment/job-candidates" },
      { title: "Job Interview", href: "/admin/recruitment/job-interview" },
    ],
  },
  {
    title: "Training",
    icon: Award,
    submenu: [
      { title: "Training List", href: "/admin/training/list" },
      { title: "Training Type", href: "/admin/training/type" },
      { title: "Trainers", href: "/admin/training/trainers" },
    ],
  },
  {
    title: "Events & Meetings",
    icon: Calendar,
    submenu: [
      { title: "Events", href: "/admin/events-meetings/events" },
      { title: "Meetings", href: "/admin/events-meetings/meetings" },
    ],
  },
  {
    title: "Payroll",
    icon: Wallet,
    submenu: [
      { title: "New Payment", href: "/admin/payroll/new-payment" },
      { title: "Payment History", href: "/admin/payroll/payment-history" },
      { title: "Payslip", href: "/admin/payroll/payslip" },
    ],
  },
  {
    title: "Project Management",
    icon: Briefcase,
    submenu: [
      { title: "Projects", href: "/admin/project-management/projects" },
      { title: "Tasks", href: "/admin/project-management/tasks" },
      { title: "Clients", href: "/admin/project-management/client" },
      { title: "Invoice", href: "/admin/project-management/invoice" },
      { title: "Tax Type", href: "/admin/project-management/tax-type" },
    ],
  },
  {
    title: "Support Tickets",
    icon: HelpCircle,
    submenu: [
      { title: "All Tickets", href: "/admin/support-tickets/all-tickets" },
      { title: "My Tickets", href: "/admin/support-tickets/my-tickets" },
      { title: "Knowledge Base", href: "/admin/support-tickets/knowledge-base" },
      { title: "Reports", href: "/admin/support-tickets/reports" },
    ],
  },
  {
    title: "Finance",
    icon: Wallet,
    submenu: [
      { title: "Accounts List", href: "/admin/finance/accounts-list" },
      { title: "Account Balances", href: "/admin/finance/account-balances" },
      { title: "Payee", href: "/admin/finance/payee" },
      { title: "Payer", href: "/admin/finance/payer" },
      { title: "Deposit", href: "/admin/finance/deposit" },
      { title: "Expense", href: "/admin/finance/expense" },
    ],
  },
  {
    title: "Assets",
    icon: Building,
    submenu: [
      { title: "Assets", href: "/admin/assets/list" },
      { title: "Category", href: "/admin/assets/category" },
      { title: "Maintenance", href: "/admin/assets/maintenance" },
    ],
  },
  {
    title: "File Manager",
    icon: FileStack,
    submenu: [
      { title: "Dashboard", href: "/admin/file-manager/dashboard" },
      { title: "Official Documents", href: "/admin/file-manager/official-documents" },
      { title: "Configuration", href: "/admin/file-manager/configuration" },
    ],
  },
  {
    title: "HR Reports",
    href: "/admin/hr-reports",
    icon: BarChart3,
  },
  {
    title: "Backup",
    href: "/admin/backup",
    icon: Database,
  },
  {
    title: "Import",
    href: "/admin/import",
    icon: Upload,
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { isMobile, isSidebarOpen, toggleSidebar } = useMobile()
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null)

  // Toggle submenu
  const toggleSubmenu = (title: string) => {
    if (openSubmenu === title) {
      setOpenSubmenu(null)
    } else {
      setOpenSubmenu(title)
    }
  }

  // Check if a menu item is active
  const isActive = (href: string) => {
    if (href === "/admin" && pathname === "/admin") {
      return true
    }
    return pathname?.startsWith(href) && href !== "/admin"
  }

  // Check if a submenu item is active
  const isSubmenuActive = (submenu: { title: string; href: string }[]) => {
    return submenu.some((item) => pathname?.startsWith(item.href))
  }

  // If sidebar is closed on desktop, show only icons
  const sidebarWidth = isSidebarOpen ? "w-64" : "w-16"

  // On mobile, sidebar is either full width or hidden
  const mobileSidebarWidth = isSidebarOpen ? "w-64" : "w-0"

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-40" onClick={toggleSidebar} />}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-50 transition-all duration-300 overflow-hidden",
          isMobile ? mobileSidebarWidth : sidebarWidth,
        )}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar header */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
            <div className="flex items-center">
              <Image src="/images/ippis-logo.jpeg" alt="IPPIS Logo" width={32} height={32} className="rounded-sm" />
              {isSidebarOpen && <span className="ml-2 font-bold text-gray-900">IPPIS Admin</span>}
            </div>
            <Button variant="ghost" size="icon" onClick={toggleSidebar} className="h-8 w-8">
              {isSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>

          {/* Sidebar content */}
          <div className="flex-1 overflow-y-auto py-2">
            <nav className="px-2 space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon

                // If item has submenu
                if (item.submenu) {
                  const isSubActive = isSubmenuActive(item.submenu)
                  const isOpen = openSubmenu === item.title

                  return (
                    <div key={item.title}>
                      <button
                        onClick={() => toggleSubmenu(item.title)}
                        className={cn(
                          "flex items-center w-full px-2 py-2 text-sm font-medium rounded-md transition-colors",
                          isSubActive ? "text-[#008751] bg-[#008751]/5" : "text-gray-700 hover:bg-gray-100",
                          !isSidebarOpen && "justify-center",
                        )}
                      >
                        <Icon
                          className={cn("h-5 w-5 flex-shrink-0", isSubActive ? "text-[#008751]" : "text-gray-500")}
                        />
                        {isSidebarOpen && (
                          <>
                            <span className="ml-3 flex-1 text-left">{item.title}</span>
                            <ChevronRight
                              className={cn(
                                "h-4 w-4 text-gray-400 transition-transform",
                                isOpen && "transform rotate-90",
                              )}
                            />
                          </>
                        )}
                      </button>

                      {/* Submenu */}
                      {isSidebarOpen && isOpen && (
                        <div className="mt-1 pl-4 space-y-1">
                          {item.submenu.map((subItem) => (
                            <Link
                              key={subItem.title}
                              href={subItem.href}
                              className={cn(
                                "flex items-center px-2 py-1.5 text-sm font-medium rounded-md transition-colors",
                                isActive(subItem.href)
                                  ? "text-[#008751] bg-[#008751]/5"
                                  : "text-gray-700 hover:bg-gray-100",
                              )}
                            >
                              <span className="ml-3">{subItem.title}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                }

                // Regular menu item
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={cn(
                      "flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors",
                      isActive(item.href) ? "text-[#008751] bg-[#008751]/5" : "text-gray-700 hover:bg-gray-100",
                      !isSidebarOpen && "justify-center",
                    )}
                  >
                    <Icon
                      className={cn("h-5 w-5 flex-shrink-0", isActive(item.href) ? "text-[#008751]" : "text-gray-500")}
                    />
                    {isSidebarOpen && <span className="ml-3">{item.title}</span>}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      </aside>
    </>
  )
}
