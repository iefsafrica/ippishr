"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Users,
  Settings,
  FileText,
  Database,
  Upload,
  Award,
  Plane,
  ArrowRightLeft,
  LogOut,
  UserMinus,
  MessageSquare,
  AlertTriangle,
  UserX,
  TrendingUp,
  Clock,
  Calendar,
  FileBarChart,
  UserPlus,
  GraduationCap,
  CalendarClock,
  DollarSign,
  FolderKanban,
  TicketCheck,
  Wallet,
  Package,
  FolderOpen,
  Menu,
  X,
  FileCheck,
} from "lucide-react"

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkIsMobile()
    window.addEventListener("resize", checkIsMobile)

    return () => {
      window.removeEventListener("resize", checkIsMobile)
    }
  }, [])

  return isMobile
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const [isCoreHROpen, setIsCoreHROpen] = useState(false)
  const [isEmployeesOpen, setIsEmployeesOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const isMobile = useIsMobile()

  useEffect(() => {
    // Check if the current path is under Core HR and open the submenu
    if (pathname?.includes("/admin/core-hr")) {
      setIsCoreHROpen(true)
    }

    // Check if the current path is under Employees and open the submenu
    if (
      pathname?.includes("/admin/employees") ||
      pathname?.includes("/admin/pending") ||
      pathname?.includes("/admin/import") ||
      pathname?.includes("/admin/documents")
    ) {
      setIsEmployeesOpen(true)
    }

    // On mobile, close the sidebar by default
    if (isMobile) {
      setIsSidebarOpen(false)
    } else {
      setIsSidebarOpen(true)
    }
  }, [pathname, isMobile])

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  const isActive = (path: string) => {
    return pathname === path
  }

  const isActiveSubPath = (path: string) => {
    return pathname?.startsWith(path)
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 p-2 bg-primary text-white rounded-md md:hidden"
      >
        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar overlay for mobile */}
      {isMobile && isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen bg-white border-r border-gray-200 transition-all duration-300 ${
          isSidebarOpen ? "w-64" : "w-0"
        } ${isMobile ? "md:w-64" : ""} overflow-hidden`}
      >
        <div className="h-full px-3 py-4 overflow-y-auto">
          <div className="flex items-center justify-center mb-5 pt-2">
            <img src="/images/ippis-logo.jpeg" alt="IPPIS Logo" className="h-12 w-auto" />
          </div>

          <ul className="space-y-2 font-medium">
            <li>
              <Link
                href="/admin"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="ml-3">Dashboard</span>
              </Link>
            </li>

            {/* Employees with submenu */}
            <li>
              <button
                type="button"
                className={`flex items-center w-full p-2 rounded-lg hover:bg-gray-100 group ${
                  isActiveSubPath("/admin/employees") ||
                  isActiveSubPath("/admin/pending") ||
                  isActiveSubPath("/admin/import") ||
                  isActiveSubPath("/admin/documents")
                    ? "bg-gray-100 text-primary"
                    : "text-gray-700"
                }`}
                onClick={() => setIsEmployeesOpen(!isEmployeesOpen)}
              >
                <Users className="w-5 h-5" />
                <span className="flex-1 ml-3 text-left whitespace-nowrap">Employees</span>
                {isEmployeesOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </button>
              {isEmployeesOpen && (
                <ul className="py-2 space-y-2 pl-6">
                  <li>
                    <Link
                      href="/admin/employees"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/employees") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span className="ml-3">Employees List</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/pending"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/pending") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <FileCheck className="w-4 h-4" />
                      <span className="ml-3">Pending Employees</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/import"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/import") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <Upload className="w-4 h-4" />
                      <span className="ml-3">Import Employees</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/documents"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/documents") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <FileText className="w-4 h-4" />
                      <span className="ml-3">Documents</span>
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Core HR with submenu */}
            <li>
              <button
                type="button"
                className={`flex items-center w-full p-2 rounded-lg hover:bg-gray-100 group ${
                  isActiveSubPath("/admin/core-hr") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
                onClick={() => setIsCoreHROpen(!isCoreHROpen)}
              >
                <Database className="w-5 h-5" />
                <span className="flex-1 ml-3 text-left whitespace-nowrap">Core HR</span>
                {isCoreHROpen ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </button>
              {isCoreHROpen && (
                <ul className="py-2 space-y-2 pl-6">
                  <li>
                    <Link
                      href="/admin/core-hr/promotion"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/core-hr/promotion") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span className="ml-3">Promotion</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/core-hr/award"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/core-hr/award") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <Award className="w-4 h-4" />
                      <span className="ml-3">Award</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/core-hr/travel"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/core-hr/travel") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <Plane className="w-4 h-4" />
                      <span className="ml-3">Travel</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/core-hr/transfer"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/core-hr/transfer") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <ArrowRightLeft className="w-4 h-4" />
                      <span className="ml-3">Transfer</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/core-hr/resignations"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/core-hr/resignations") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <UserMinus className="w-4 h-4" />
                      <span className="ml-3">Resignations</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/core-hr/complaints"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/core-hr/complaints") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span className="ml-3">Complaints</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/core-hr/warnings"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/core-hr/warnings") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                      <span className="ml-3">Warnings</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/core-hr/terminations"
                      className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                        isActive("/admin/core-hr/terminations") ? "bg-gray-100 text-primary" : "text-gray-700"
                      }`}
                    >
                      <UserX className="w-4 h-4" />
                      <span className="ml-3">Terminations</span>
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Performance */}
            <li>
              <Link
                href="/admin/performance"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/performance") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <TrendingUp className="w-5 h-5" />
                <span className="ml-3">Performance</span>
              </Link>
            </li>

            {/* Timesheets */}
            <li>
              <Link
                href="/admin/timesheets"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/timesheets") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <Clock className="w-5 h-5" />
                <span className="ml-3">Timesheets</span>
              </Link>
            </li>

            {/* HR Calendar */}
            <li>
              <Link
                href="/admin/hr-calendar"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/hr-calendar") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <Calendar className="w-5 h-5" />
                <span className="ml-3">HR Calendar</span>
              </Link>
            </li>

            {/* HR Reports */}
            <li>
              <Link
                href="/admin/hr-reports"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/hr-reports") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <FileBarChart className="w-5 h-5" />
                <span className="ml-3">HR Reports</span>
              </Link>
            </li>

            {/* Recruitment */}
            <li>
              <Link
                href="/admin/recruitment"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/recruitment") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <UserPlus className="w-5 h-5" />
                <span className="ml-3">Recruitment</span>
              </Link>
            </li>

            {/* Training */}
            <li>
              <Link
                href="/admin/training"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/training") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <GraduationCap className="w-5 h-5" />
                <span className="ml-3">Training</span>
              </Link>
            </li>

            {/* Events & Meetings */}
            <li>
              <Link
                href="/admin/events-meetings"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/events-meetings") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <CalendarClock className="w-5 h-5" />
                <span className="ml-3">Events & Meetings</span>
              </Link>
            </li>

            {/* Payroll */}
            <li>
              <Link
                href="/admin/payroll"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/payroll") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <DollarSign className="w-5 h-5" />
                <span className="ml-3">Payroll</span>
              </Link>
            </li>

            {/* Project Management */}
            <li>
              <Link
                href="/admin/project-management"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/project-management") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <FolderKanban className="w-5 h-5" />
                <span className="ml-3">Project Management</span>
              </Link>
            </li>

            {/* Support Tickets */}
            <li>
              <Link
                href="/admin/support-tickets"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/support-tickets") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <TicketCheck className="w-5 h-5" />
                <span className="ml-3">Support Tickets</span>
              </Link>
            </li>

            {/* Finance */}
            <li>
              <Link
                href="/admin/finance"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/finance") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <Wallet className="w-5 h-5" />
                <span className="ml-3">Finance</span>
              </Link>
            </li>

            {/* Assets */}
            <li>
              <Link
                href="/admin/assets"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/assets") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <Package className="w-5 h-5" />
                <span className="ml-3">Assets</span>
              </Link>
            </li>

            {/* File Manager */}
            <li>
              <Link
                href="/admin/file-manager"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/file-manager") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <FolderOpen className="w-5 h-5" />
                <span className="ml-3">File Manager</span>
              </Link>
            </li>

            {/* Reports */}
            <li>
              <Link
                href="/admin/reports"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/reports") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <FileBarChart className="w-5 h-5" />
                <span className="ml-3">Reports</span>
              </Link>
            </li>

            {/* Settings */}
            <li>
              <Link
                href="/admin/settings"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/settings") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <Settings className="w-5 h-5" />
                <span className="ml-3">Settings</span>
              </Link>
            </li>

            {/* Backup */}
            <li>
              <Link
                href="/admin/backup"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/backup") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <Database className="w-5 h-5" />
                <span className="ml-3">Backup</span>
              </Link>
            </li>

            {/* Logout */}
            <li>
              <Link
                href="/admin/logout"
                className={`flex items-center p-2 rounded-lg hover:bg-gray-100 group ${
                  isActive("/admin/logout") ? "bg-gray-100 text-primary" : "text-gray-700"
                }`}
              >
                <LogOut className="w-5 h-5" />
                <span className="ml-3">Logout</span>
              </Link>
            </li>
          </ul>
        </div>
      </aside>
    </>
  )
}
