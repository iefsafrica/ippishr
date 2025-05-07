"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import useIsMobile from "@/hooks/use-mobile" // Fixed import
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  Database,
  Upload,
  ArrowLeftRight,
  Clock,
  DollarSign,
  TrendingUp,
  Calendar,
  FileBarChart,
  UserPlus,
  GraduationCap,
  CalendarClock,
  FolderKanban,
  TicketCheck,
  Wallet,
  Package,
  FolderOpen,
  Award,
  Plane,
  LogOut,
  AlertTriangle,
  UserMinus,
  UserCheck,
  Menu,
} from "lucide-react"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function AdminSidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const isMobile = useIsMobile() // Fixed usage
  const [open, setOpen] = useState(false)

  // Track expanded state for each collapsible menu
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    "core-hr": false,
    employees: false,
  })

  const toggleMenu = (menu: string) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }))
  }

  const isActive = (path: string) => {
    return pathname === path || pathname?.startsWith(`${path}/`)
  }

  const sidebarContent = (
    <div className={cn("pb-12 h-full flex flex-col", className)}>
      <div className="space-y-4 py-4 flex-1">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">Admin Dashboard</h2>
          <div className="space-y-1">
            <Link href="/admin" passHref>
              <Button
                variant={
                  isActive("/admin") && !isActive("/admin/employees") && !pathname?.includes("/admin/core-hr")
                    ? "secondary"
                    : "ghost"
                }
                className="w-full justify-start"
              >
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
            </Link>

            {/* Employees Menu with Submenu */}
            <div>
              <Button variant="ghost" className="w-full justify-start" onClick={() => toggleMenu("employees")}>
                <Users className="mr-2 h-4 w-4" />
                <span className="flex-1 text-left">Employees</span>
                {expandedMenus["employees"] ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>

              {expandedMenus["employees"] && (
                <div className="ml-6 mt-1 space-y-1">
                  <Link href="/admin/employees" passHref>
                    <Button
                      variant={isActive("/admin/employees") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <Users className="mr-2 h-4 w-4" />
                      Employees List
                    </Button>
                  </Link>
                  <Link href="/admin/pending" passHref>
                    <Button
                      variant={isActive("/admin/pending") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <Clock className="mr-2 h-4 w-4" />
                      Pending Employees
                    </Button>
                  </Link>
                  <Link href="/admin/import" passHref>
                    <Button
                      variant={isActive("/admin/import") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Import Employees
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            <Link href="/admin/documents" passHref>
              <Button variant={isActive("/admin/documents") ? "secondary" : "ghost"} className="w-full justify-start">
                <FileText className="mr-2 h-4 w-4" />
                Documents
              </Button>
            </Link>

            {/* Core HR Menu with Submenu */}
            <div>
              <Button variant="ghost" className="w-full justify-start" onClick={() => toggleMenu("core-hr")}>
                <Users className="mr-2 h-4 w-4" />
                <span className="flex-1 text-left">Core HR</span>
                {expandedMenus["core-hr"] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>

              {expandedMenus["core-hr"] && (
                <div className="ml-6 mt-1 space-y-1">
                  <Link href="/admin/core-hr/promotion" passHref>
                    <Button
                      variant={isActive("/admin/core-hr/promotion") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <UserCheck className="mr-2 h-4 w-4" />
                      Promotion
                    </Button>
                  </Link>
                  <Link href="/admin/core-hr/award" passHref>
                    <Button
                      variant={isActive("/admin/core-hr/award") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <Award className="mr-2 h-4 w-4" />
                      Award
                    </Button>
                  </Link>
                  <Link href="/admin/core-hr/travel" passHref>
                    <Button
                      variant={isActive("/admin/core-hr/travel") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <Plane className="mr-2 h-4 w-4" />
                      Travel
                    </Button>
                  </Link>
                  <Link href="/admin/core-hr/transfer" passHref>
                    <Button
                      variant={isActive("/admin/core-hr/transfer") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <ArrowLeftRight className="mr-2 h-4 w-4" />
                      Transfer
                    </Button>
                  </Link>
                  <Link href="/admin/core-hr/resignations" passHref>
                    <Button
                      variant={isActive("/admin/core-hr/resignations") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Resignations
                    </Button>
                  </Link>
                  <Link href="/admin/core-hr/complaints" passHref>
                    <Button
                      variant={isActive("/admin/core-hr/complaints") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <AlertTriangle className="mr-2 h-4 w-4" />
                      Complaints
                    </Button>
                  </Link>
                  <Link href="/admin/core-hr/warnings" passHref>
                    <Button
                      variant={isActive("/admin/core-hr/warnings") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <AlertTriangle className="mr-2 h-4 w-4" />
                      Warnings
                    </Button>
                  </Link>
                  <Link href="/admin/core-hr/terminations" passHref>
                    <Button
                      variant={isActive("/admin/core-hr/terminations") ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      size="sm"
                    >
                      <UserMinus className="mr-2 h-4 w-4" />
                      Terminations
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* New menu items */}
            <Link href="/admin/timesheets" passHref>
              <Button variant={isActive("/admin/timesheets") ? "secondary" : "ghost"} className="w-full justify-start">
                <Clock className="mr-2 h-4 w-4" />
                Timesheets
              </Button>
            </Link>

            <Link href="/admin/payroll" passHref>
              <Button variant={isActive("/admin/payroll") ? "secondary" : "ghost"} className="w-full justify-start">
                <DollarSign className="mr-2 h-4 w-4" />
                Payroll
              </Button>
            </Link>

            <Link href="/admin/performance" passHref>
              <Button variant={isActive("/admin/performance") ? "secondary" : "ghost"} className="w-full justify-start">
                <TrendingUp className="mr-2 h-4 w-4" />
                Performance
              </Button>
            </Link>

            <Link href="/admin/hr-calendar" passHref>
              <Button variant={isActive("/admin/hr-calendar") ? "secondary" : "ghost"} className="w-full justify-start">
                <Calendar className="mr-2 h-4 w-4" />
                HR Calendar
              </Button>
            </Link>

            <Link href="/admin/hr-reports" passHref>
              <Button variant={isActive("/admin/hr-reports") ? "secondary" : "ghost"} className="w-full justify-start">
                <FileBarChart className="mr-2 h-4 w-4" />
                HR Reports
              </Button>
            </Link>

            <Link href="/admin/recruitment" passHref>
              <Button variant={isActive("/admin/recruitment") ? "secondary" : "ghost"} className="w-full justify-start">
                <UserPlus className="mr-2 h-4 w-4" />
                Recruitment
              </Button>
            </Link>

            <Link href="/admin/training" passHref>
              <Button variant={isActive("/admin/training") ? "secondary" : "ghost"} className="w-full justify-start">
                <GraduationCap className="mr-2 h-4 w-4" />
                Training
              </Button>
            </Link>

            <Link href="/admin/events-meetings" passHref>
              <Button
                variant={isActive("/admin/events-meetings") ? "secondary" : "ghost"}
                className="w-full justify-start"
              >
                <CalendarClock className="mr-2 h-4 w-4" />
                Events & Meetings
              </Button>
            </Link>

            <Link href="/admin/project-management" passHref>
              <Button
                variant={isActive("/admin/project-management") ? "secondary" : "ghost"}
                className="w-full justify-start"
              >
                <FolderKanban className="mr-2 h-4 w-4" />
                Project Management
              </Button>
            </Link>

            <Link href="/admin/support-tickets" passHref>
              <Button
                variant={isActive("/admin/support-tickets") ? "secondary" : "ghost"}
                className="w-full justify-start"
              >
                <TicketCheck className="mr-2 h-4 w-4" />
                Support Tickets
              </Button>
            </Link>

            <Link href="/admin/finance" passHref>
              <Button variant={isActive("/admin/finance") ? "secondary" : "ghost"} className="w-full justify-start">
                <Wallet className="mr-2 h-4 w-4" />
                Finance
              </Button>
            </Link>

            <Link href="/admin/assets" passHref>
              <Button variant={isActive("/admin/assets") ? "secondary" : "ghost"} className="w-full justify-start">
                <Package className="mr-2 h-4 w-4" />
                Assets
              </Button>
            </Link>

            <Link href="/admin/file-manager" passHref>
              <Button
                variant={isActive("/admin/file-manager") ? "secondary" : "ghost"}
                className="w-full justify-start"
              >
                <FolderOpen className="mr-2 h-4 w-4" />
                File Manager
              </Button>
            </Link>

            <Link href="/admin/reports" passHref>
              <Button variant={isActive("/admin/reports") ? "secondary" : "ghost"} className="w-full justify-start">
                <FileBarChart className="mr-2 h-4 w-4" />
                Reports
              </Button>
            </Link>

            <Link href="/admin/settings" passHref>
              <Button variant={isActive("/admin/settings") ? "secondary" : "ghost"} className="w-full justify-start">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </Link>

            <Link href="/admin/backup" passHref>
              <Button variant={isActive("/admin/backup") ? "secondary" : "ghost"} className="w-full justify-start">
                <Database className="mr-2 h-4 w-4" />
                Backup
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64">
          <ScrollArea className="h-full">{sidebarContent}</ScrollArea>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div className="hidden lg:block">
      <ScrollArea className="h-screen py-2 w-64">{sidebarContent}</ScrollArea>
    </div>
  )
}
