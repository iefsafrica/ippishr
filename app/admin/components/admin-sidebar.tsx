"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  Database,
  Upload,
  Download,
  Award,
  Briefcase,
  AlertTriangle,
  UserMinus,
  MessageSquare,
  Plane,
  ArrowRightLeft,
  TrendingUp,
  Target,
  BarChart2,
  LineChart,
  CheckSquare,
} from "lucide-react"

type MenuItem = {
  name: string
  href: string
  icon: React.ReactNode
  submenu?: MenuItem[]
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    "Core HR": false,
    Performance: false,
  })

  const menuItems: MenuItem[] = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      name: "Employees",
      href: "/admin/employees",
      icon: <Users className="h-5 w-5" />,
    },
    {
      name: "Pending Approvals",
      href: "/admin/pending",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      name: "Documents",
      href: "/admin/documents",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      name: "Core HR",
      href: "#",
      icon: <Briefcase className="h-5 w-5" />,
      submenu: [
        {
          name: "Awards",
          href: "/admin/core-hr/award",
          icon: <Award className="h-4 w-4" />,
        },
        {
          name: "Travel",
          href: "/admin/core-hr/travel",
          icon: <Plane className="h-4 w-4" />,
        },
        {
          name: "Transfers",
          href: "/admin/core-hr/transfer",
          icon: <ArrowRightLeft className="h-4 w-4" />,
        },
        {
          name: "Promotions",
          href: "/admin/core-hr/promotion",
          icon: <TrendingUp className="h-4 w-4" />,
        },
        {
          name: "Complaints",
          href: "/admin/core-hr/complaints",
          icon: <MessageSquare className="h-4 w-4" />,
        },
        {
          name: "Warnings",
          href: "/admin/core-hr/warnings",
          icon: <AlertTriangle className="h-4 w-4" />,
        },
        {
          name: "Terminations",
          href: "/admin/core-hr/terminations",
          icon: <UserMinus className="h-4 w-4" />,
        },
        {
          name: "Resignations",
          href: "/admin/core-hr/resignations",
          icon: <UserMinus className="h-4 w-4" />,
        },
      ],
    },
    {
      name: "Performance",
      href: "#",
      icon: <BarChart2 className="h-5 w-5" />,
      submenu: [
        {
          name: "Goal Type",
          href: "/admin/performance/goal-type",
          icon: <Target className="h-4 w-4" />,
        },
        {
          name: "Goal Tracking",
          href: "/admin/performance/goal-tracking",
          icon: <CheckSquare className="h-4 w-4" />,
        },
        {
          name: "Indicator",
          href: "/admin/performance/indicator",
          icon: <LineChart className="h-4 w-4" />,
        },
        {
          name: "Appraisal",
          href: "/admin/performance/appraisal",
          icon: <TrendingUp className="h-4 w-4" />,
        },
      ],
    },
    {
      name: "Reports",
      href: "/admin/reports",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      name: "Import",
      href: "/admin/import",
      icon: <Upload className="h-5 w-5" />,
    },
    {
      name: "Backup",
      href: "/admin/backup",
      icon: <Download className="h-5 w-5" />,
    },
    {
      name: "Data Management",
      href: "/admin/data-management",
      icon: <Database className="h-5 w-5" />,
    },
    {
      name: "Settings",
      href: "/admin/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ]

  const toggleSubmenu = (name: string) => {
    setOpenMenus((prev) => ({
      ...prev,
      [name]: !prev[name],
    }))
  }

  const isActive = (href: string) => {
    return pathname === href
  }

  const isSubmenuActive = (submenu: MenuItem[] | undefined) => {
    if (!submenu) return false
    return submenu.some((item) => pathname === item.href)
  }

  return (
    <div className="h-full w-64 bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4">
        <h2 className="text-xl font-bold text-gray-800">Admin Dashboard</h2>
      </div>
      <nav className="mt-2">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.name}>
              {item.submenu ? (
                <div>
                  <button
                    onClick={() => toggleSubmenu(item.name)}
                    className={`flex items-center w-full px-4 py-2 text-left text-sm ${
                      isSubmenuActive(item.submenu)
                        ? "bg-gray-100 text-gray-900 font-medium"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="mr-2">{item.icon}</span>
                    <span>{item.name}</span>
                    <span className="ml-auto">
                      {openMenus[item.name] ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                  {openMenus[item.name] && (
                    <ul className="pl-10 mt-1 space-y-1">
                      {item.submenu.map((subItem) => (
                        <li key={subItem.name}>
                          <Link
                            href={subItem.href}
                            className={`flex items-center px-2 py-1.5 text-sm rounded-md ${
                              isActive(subItem.href)
                                ? "bg-gray-100 text-gray-900 font-medium"
                                : "text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            <span className="mr-2">{subItem.icon}</span>
                            <span>{subItem.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <Link
                  href={item.href}
                  className={`flex items-center px-4 py-2 text-sm ${
                    isActive(item.href) ? "bg-gray-100 text-gray-900 font-medium" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span className="mr-2">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
