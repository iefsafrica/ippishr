"use client"

import { useState, useEffect } from "react"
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
  LogOut,
  Menu,
  Award,
  Plane,
  ArrowRightLeft,
  ReplaceIcon as Resign,
  MessageSquare,
  AlertTriangle,
  UserMinus,
  UserPlus,
  Clock,
  Calendar,
  FileBarChart,
  GraduationCap,
  CalendarClock,
  DollarSign,
  FolderKanban,
  TicketCheck,
  Wallet,
  Package,
  FolderOpen,
  TrendingUp,
  BarChart,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

// Custom hook for mobile detection
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    // Initial check
    checkIsMobile()

    // Add event listener for window resize
    window.addEventListener("resize", checkIsMobile)

    // Cleanup
    return () => {
      window.removeEventListener("resize", checkIsMobile)
    }
  }, [])

  return isMobile
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const isMobile = useIsMobile()
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    coreHr: false,
  })

  const toggleMenu = (menu: string) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }))
  }

  const isActive = (path: string) => {
    return pathname === path
  }

  const isActiveParent = (basePath: string) => {
    return pathname?.startsWith(basePath)
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center border-b px-4">
        <Link className="flex items-center gap-2 font-semibold" href="/admin">
          <LayoutDashboard className="h-6 w-6" />
          <span>IPPIS Admin</span>
        </Link>
      </div>
      <ScrollArea className="flex-1 px-2">
        <div className="space-y-2 py-2">
          <Link
            href="/admin"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin") ? "bg-accent" : ""
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>

          <Link
            href="/admin/employees"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/employees") ? "bg-accent" : ""
            }`}
          >
            <Users className="h-4 w-4" />
            Employees
          </Link>

          <Link
            href="/admin/pending"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/pending") ? "bg-accent" : ""
            }`}
          >
            <Users className="h-4 w-4" />
            Pending Employees
          </Link>

          <Link
            href="/admin/documents"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/documents") ? "bg-accent" : ""
            }`}
          >
            <FileText className="h-4 w-4" />
            Documents
          </Link>

          <Link
            href="/admin/reports"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/reports") ? "bg-accent" : ""
            }`}
          >
            <FileText className="h-4 w-4" />
            Reports
          </Link>

          <Link
            href="/admin/import"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/import") ? "bg-accent" : ""
            }`}
          >
            <Upload className="h-4 w-4" />
            Import
          </Link>

          <Link
            href="/admin/backup"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/backup") ? "bg-accent" : ""
            }`}
          >
            <Database className="h-4 w-4" />
            Backup
          </Link>

          <div className="py-2">
            <div
              className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent"
              onClick={() => toggleMenu("coreHr")}
            >
              <div className="flex items-center gap-3">
                <BarChart className="h-4 w-4" />
                <span>Core HR</span>
              </div>
              {openMenus.coreHr ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </div>
            {openMenus.coreHr && (
              <div className="ml-4 mt-2 space-y-1 border-l pl-2">
                <Link
                  href="/admin/core-hr/promotion"
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive("/admin/core-hr/promotion") ? "bg-accent" : ""
                  }`}
                >
                  <UserPlus className="h-4 w-4" />
                  Promotion
                </Link>
                <Link
                  href="/admin/core-hr/award"
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive("/admin/core-hr/award") ? "bg-accent" : ""
                  }`}
                >
                  <Award className="h-4 w-4" />
                  Award
                </Link>
                <Link
                  href="/admin/core-hr/travel"
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive("/admin/core-hr/travel") ? "bg-accent" : ""
                  }`}
                >
                  <Plane className="h-4 w-4" />
                  Travel
                </Link>
                <Link
                  href="/admin/core-hr/transfer"
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive("/admin/core-hr/transfer") ? "bg-accent" : ""
                  }`}
                >
                  <ArrowRightLeft className="h-4 w-4" />
                  Transfer
                </Link>
                <Link
                  href="/admin/core-hr/resignations"
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive("/admin/core-hr/resignations") ? "bg-accent" : ""
                  }`}
                >
                  <Resign className="h-4 w-4" />
                  Resignations
                </Link>
                <Link
                  href="/admin/core-hr/complaints"
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive("/admin/core-hr/complaints") ? "bg-accent" : ""
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  Complaints
                </Link>
                <Link
                  href="/admin/core-hr/warnings"
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive("/admin/core-hr/warnings") ? "bg-accent" : ""
                  }`}
                >
                  <AlertTriangle className="h-4 w-4" />
                  Warnings
                </Link>
                <Link
                  href="/admin/core-hr/terminations"
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive("/admin/core-hr/terminations") ? "bg-accent" : ""
                  }`}
                >
                  <UserMinus className="h-4 w-4" />
                  Terminations
                </Link>
              </div>
            )}
          </div>

          {/* New menu items added after Core HR */}
          <Link
            href="/admin/performance"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/performance") ? "bg-accent" : ""
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            Performance
          </Link>

          <Link
            href="/admin/timesheets"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/timesheets") ? "bg-accent" : ""
            }`}
          >
            <Clock className="h-4 w-4" />
            Timesheets
          </Link>

          <Link
            href="/admin/hr-calendar"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/hr-calendar") ? "bg-accent" : ""
            }`}
          >
            <Calendar className="h-4 w-4" />
            HR Calendar
          </Link>

          <Link
            href="/admin/hr-reports"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/hr-reports") ? "bg-accent" : ""
            }`}
          >
            <FileBarChart className="h-4 w-4" />
            HR Reports
          </Link>

          <Link
            href="/admin/recruitment"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/recruitment") ? "bg-accent" : ""
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Recruitment
          </Link>

          <Link
            href="/admin/training"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/training") ? "bg-accent" : ""
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            Training
          </Link>

          <Link
            href="/admin/events-meetings"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/events-meetings") ? "bg-accent" : ""
            }`}
          >
            <CalendarClock className="h-4 w-4" />
            Events & Meetings
          </Link>

          <Link
            href="/admin/payroll"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/payroll") ? "bg-accent" : ""
            }`}
          >
            <DollarSign className="h-4 w-4" />
            Payroll
          </Link>

          <Link
            href="/admin/project-management"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/project-management") ? "bg-accent" : ""
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            Project Management
          </Link>

          <Link
            href="/admin/support-tickets"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/support-tickets") ? "bg-accent" : ""
            }`}
          >
            <TicketCheck className="h-4 w-4" />
            Support Tickets
          </Link>

          <Link
            href="/admin/finance"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/finance") ? "bg-accent" : ""
            }`}
          >
            <Wallet className="h-4 w-4" />
            Finance
          </Link>

          <Link
            href="/admin/assets"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/assets") ? "bg-accent" : ""
            }`}
          >
            <Package className="h-4 w-4" />
            Assets
          </Link>

          <Link
            href="/admin/file-manager"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/file-manager") ? "bg-accent" : ""
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            File Manager
          </Link>

          <Link
            href="/admin/settings"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/settings") ? "bg-accent" : ""
            }`}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>

          <Link
            href="/admin/logout"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
              isActive("/admin/logout") ? "bg-accent" : ""
            }`}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Link>
        </div>
      </ScrollArea>
    </div>
  )

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="h-9 w-9">
            <Menu className="h-4 w-4" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div className="hidden border-r md:block">
      <SidebarContent />
    </div>
  )
}
