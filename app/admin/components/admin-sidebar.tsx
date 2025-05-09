"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  Users,
  UserPlus,
  Upload,
  UserCog,
  LineChart,
  Clock,
  Calendar,
  FileBarChart,
  UserCheck,
  GraduationCap,
  CalendarClock,
  DollarSign,
  FolderKanban,
  LifeBuoy,
  PiggyBank,
  Boxes,
  FolderOpen,
  Wrench,
  FileText,
  BarChart2,
  Settings,
  Database,
  ChevronRight,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

export default function AdminSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    "Core HR": false,
    Performance: false,
    Timesheets: false,
    "HR Reports": false,
  })

  const toggleMenu = (menu: string) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }))
  }

  const isActive = (path: string) => {
    return pathname === path
  }

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      name: "Employees List",
      path: "/admin/employees",
      icon: <Users className="h-5 w-5" />,
    },
    {
      name: "Pending Employees",
      path: "/admin/pending",
      icon: <UserPlus className="h-5 w-5" />,
    },
    {
      name: "Import Employees",
      path: "/admin/import",
      icon: <Upload className="h-5 w-5" />,
    },
    {
      name: "Core HR",
      icon: <UserCog className="h-5 w-5" />,
      submenu: [
        { name: "Award", path: "/admin/core-hr/award" },
        { name: "Travel", path: "/admin/core-hr/travel" },
        { name: "Transfer", path: "/admin/core-hr/transfer" },
        { name: "Promotion", path: "/admin/core-hr/promotion" },
        { name: "Complaints", path: "/admin/core-hr/complaints" },
        { name: "Warnings", path: "/admin/core-hr/warnings" },
        { name: "Terminations", path: "/admin/core-hr/terminations" },
        { name: "Resignations", path: "/admin/core-hr/resignations" },
      ],
    },
    {
      name: "Performance",
      icon: <LineChart className="h-5 w-5" />,
      submenu: [
        { name: "Performance", path: "/admin/performance" },
        { name: "Goal Type", path: "/admin/performance/goal-type" },
        { name: "Goal Tracking", path: "/admin/performance/goal-tracking" },
        { name: "Indicator", path: "/admin/performance/indicator" },
        { name: "Appraisal", path: "/admin/performance/appraisal" },
      ],
    },
    {
      name: "Timesheets",
      icon: <Clock className="h-5 w-5" />,
      submenu: [
        { name: "Attendances", path: "/admin/timesheets/attendances" },
        { name: "Date Wise Attendances", path: "/admin/timesheets/date-wise-attendances" },
        { name: "Monthly Attendances", path: "/admin/timesheets/monthly-attendances" },
        { name: "Update Attendances", path: "/admin/timesheets/update-attendances" },
        { name: "Import Attendances", path: "/admin/timesheets/import-attendances" },
        { name: "Office Shift", path: "/admin/timesheets/office-shift" },
        { name: "Manage Holiday", path: "/admin/timesheets/manage-holiday" },
        { name: "Manage Leaves", path: "/admin/timesheets/manage-leaves" },
      ],
    },
    {
      name: "HR Calendar",
      path: "/admin/hr-calendar",
      icon: <Calendar className="h-5 w-5" />,
    },
    {
      name: "HR Reports",
      icon: <FileBarChart className="h-5 w-5" />,
      submenu: [
        { name: "Reports", path: "/admin/hr-reports" },
        { name: "Attendance", path: "/admin/hr-reports/attendance" },
        { name: "Training", path: "/admin/hr-reports/training" },
        { name: "Project", path: "/admin/hr-reports/project" },
        { name: "Task", path: "/admin/hr-reports/task" },
        { name: "Employees", path: "/admin/hr-reports/employees" },
        { name: "Account", path: "/admin/hr-reports/account" },
        { name: "Expense", path: "/admin/hr-reports/expense" },
        { name: "Deposit", path: "/admin/hr-reports/deposit" },
        { name: "Transaction", path: "/admin/hr-reports/transaction" },
        { name: "Pension", path: "/admin/hr-reports/pension" },
      ],
    },
    {
      name: "Recruitment",
      path: "/admin/recruitment",
      icon: <UserCheck className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "Training",
      path: "/admin/training",
      icon: <GraduationCap className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "Events & Meetings",
      path: "/admin/events-meetings",
      icon: <CalendarClock className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "Payroll",
      path: "/admin/payroll",
      icon: <DollarSign className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "Project Management",
      path: "/admin/project-management",
      icon: <FolderKanban className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "Support Tickets",
      path: "/admin/support-tickets",
      icon: <LifeBuoy className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "Finance",
      path: "/admin/finance",
      icon: <PiggyBank className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "Assets",
      path: "/admin/assets",
      icon: <Boxes className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "File Manager",
      path: "/admin/file-manager",
      icon: <FolderOpen className="h-5 w-5" />,
      soon: true,
    },
    {
      name: "Diagnostics",
      path: "/admin/diagnostics",
      icon: <Wrench className="h-5 w-5" />,
    },
    {
      name: "Documents",
      path: "/admin/documents",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      name: "Reports",
      path: "/admin/reports",
      icon: <BarChart2 className="h-5 w-5" />,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: <Settings className="h-5 w-5" />,
    },
    {
      name: "Backup Database",
      path: "/admin/backup",
      icon: <Database className="h-5 w-5" />,
    },
  ]

  return (
    <aside
      className={cn(
        "bg-white border-r border-gray-200 flex flex-col transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <Link href="/admin" className="flex items-center">
          <div className="h-8 w-8 bg-green-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold">IP</span>
          </div>
          {!collapsed && <span className="ml-2 font-semibold text-gray-900">IPPIS Admin</span>}
        </Link>
        <button onClick={() => setCollapsed(!collapsed)} className="text-gray-500 hover:text-gray-700">
          <ChevronRight className={cn("h-5 w-5 transition-transform", collapsed ? "rotate-180" : "")} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <nav className="px-2 space-y-1">
          {menuItems.map((item, index) => (
            <div key={index}>
              {item.submenu ? (
                <div className="mb-1">
                  <button
                    onClick={() => toggleMenu(item.name)}
                    className={cn(
                      "w-full flex items-center px-3 py-2 text-sm font-medium rounded-md",
                      "hover:bg-gray-100 hover:text-gray-900",
                      "focus:outline-none focus:bg-gray-100",
                      expandedMenus[item.name] ? "bg-gray-100 text-gray-900" : "text-gray-700",
                    )}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left">{item.name}</span>
                        <ChevronDown
                          className={cn("h-4 w-4 transition-transform", expandedMenus[item.name] ? "rotate-180" : "")}
                        />
                      </>
                    )}
                  </button>

                  {expandedMenus[item.name] && !collapsed && (
                    <div className="mt-1 pl-10 space-y-1">
                      {item.submenu.map((subitem, subindex) => (
                        <Link
                          key={subindex}
                          href={subitem.path}
                          className={cn(
                            "block px-3 py-2 text-sm rounded-md",
                            "hover:bg-gray-100",
                            isActive(subitem.path) ? "bg-green-100 text-green-800 font-medium" : "text-gray-700",
                          )}
                        >
                          {subitem.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href={item.path}
                  className={cn(
                    "flex items-center px-3 py-2 text-sm font-medium rounded-md mb-1",
                    "hover:bg-gray-100 hover:text-gray-900",
                    "focus:outline-none focus:bg-gray-100",
                    isActive(item.path) ? "bg-green-100 text-green-800" : "text-gray-700",
                  )}
                >
                  <span className={cn("flex-shrink-0", collapsed ? "" : "mr-3")}>{item.icon}</span>
                  {!collapsed && <span className="flex-1">{item.name}</span>}
                  {!collapsed && item.soon && (
                    <Badge variant="outline" className="ml-2 text-xs bg-amber-50 text-amber-800 border-amber-200">
                      Soon
                    </Badge>
                  )}
                </Link>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-500 text-center">{collapsed ? "IPPIS" : "IPPIS Admin Portal v1.0"}</div>
      </div>
    </aside>
  )
}
