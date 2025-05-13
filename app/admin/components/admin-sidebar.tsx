"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, UserCheck, Upload, Database, ChevronDown, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMobile } from "@/hooks/use-mobile"
import Image from "next/image"
import { TooltipProvider } from "@/components/ui/tooltip"

interface NavItem {
  title: string
  href: string
  icon: React.ReactNode
  submenu?: NavItem[]
  active?: boolean
}

export function AdminSidebar() {
  const pathname = usePathname()
  const { isSidebarOpen, closeSidebar } = useMobile()
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({})
  const [navItems, setNavItems] = useState<NavItem[]>([])
  const [systemSetupItems, setSystemSetupItems] = useState<NavItem[]>([])
  const [loading, setLoading] = useState(true)
  const [collapsed, setCollapsed] = useState(false)
  const [coreHROpen, setCoreHROpen] = useState(false)
  const [performanceOpen, setPerformanceOpen] = useState(false)
  const [timesheetsOpen, setTimesheetsOpen] = useState(false)
  const [hrReportsOpen, setHrReportsOpen] = useState(false)
  const [recruitmentOpen, setRecruitmentOpen] = useState(false)
  const [trainingOpen, setTrainingOpen] = useState(false)
  const [eventsMeetingsOpen, setEventsMeetingsOpen] = useState(false)
  const [projectManagementOpen, setProjectManagementOpen] = useState(false)
  const [payrollOpen, setPayrollOpen] = useState(false)
  const [financeOpen, setFinanceOpen] = useState(false)
  const [assetsOpen, setAssetsOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("")
  const [fileManagerOpen, setFileManagerOpen] = useState(false)
  const [supportTicketsOpen, setSupportTicketsOpen] = useState(false)

  // Fetch navigation items from the backend
  useEffect(() => {
    const fetchNavItems = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/admin/navigation")

        if (!response.ok) {
          throw new Error("Failed to fetch navigation data")
        }

        const data = await response.json()

        // Separate main nav items from system setup items
        const mainItems = data.items.filter((item: any) => item.category !== "system")
        const setupItems = data.items.filter((item: any) => item.category === "system")

        setNavItems(mainItems)
        setSystemSetupItems(setupItems)
      } catch (error) {
        console.error("Error fetching navigation:", error)
        // Fallback to default navigation if API fails
        setDefaultNavigation()
      } finally {
        setLoading(false)
      }
    }

    fetchNavItems()
  }, [])

  // Set default navigation as fallback
  const setDefaultNavigation = () => {
    setNavItems([
      {
        title: "Dashboard",
        href: "/admin",
        icon: <LayoutDashboard className="h-5 w-5" />,
      },
      {
        title: "Employees List",
        href: "/admin/employees",
        icon: <Users className="h-5 w-5" />,
      },
      {
        title: "Pending Employees",
        href: "/admin/pending",
        icon: <UserCheck className="h-5 w-5" />,
      },
      {
        title: "Import Employees",
        href: "/admin/import",
        icon: <Upload className="h-5 w-5" />,
      },
      // Other main navigation items...
    ])

    setSystemSetupItems([
      {
        title: "Database Setup",
        href: "/admin/setup",
        icon: <Database className="h-5 w-5" />,
      },
      {
        title: "Users Setup",
        href: "/admin/users-setup",
        icon: <Users className="h-5 w-5" />,
      },
    ])
  }

  // Toggle submenu open/closed state
  const toggleSubmenu = (title: string) => {
    setOpenMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }))
  }

  // Update active section based on pathname
  useEffect(() => {
    if (pathname?.startsWith("/admin/core-hr")) {
      setCoreHROpen(true)
      setActiveSection("core-hr")
    } else if (pathname?.startsWith("/admin/performance")) {
      setPerformanceOpen(true)
      setActiveSection("performance")
    } else if (pathname?.startsWith("/admin/timesheets")) {
      setTimesheetsOpen(true)
      setActiveSection("timesheets")
    } else if (pathname?.startsWith("/admin/hr-reports")) {
      setHrReportsOpen(true)
      setActiveSection("hr-reports")
    } else if (pathname?.startsWith("/admin/recruitment")) {
      setRecruitmentOpen(true)
      setActiveSection("recruitment")
    } else if (pathname?.startsWith("/admin/training")) {
      setTrainingOpen(true)
      setActiveSection("training")
    } else if (pathname?.startsWith("/admin/events-meetings")) {
      setEventsMeetingsOpen(true)
      setActiveSection("events-meetings")
    } else if (pathname?.startsWith("/admin/project-management")) {
      setProjectManagementOpen(true)
      setActiveSection("project-management")
    } else if (pathname?.startsWith("/admin/payroll")) {
      setPayrollOpen(true)
      setActiveSection("payroll")
    } else if (pathname?.startsWith("/admin/finance")) {
      setFinanceOpen(true)
      setActiveSection("finance")
    } else if (pathname?.startsWith("/admin/assets")) {
      setAssetsOpen(true)
      setActiveSection("assets")
    } else if (pathname?.startsWith("/admin/file-manager")) {
      setFileManagerOpen(true)
      setActiveSection("file-manager")
    } else if (pathname?.startsWith("/admin/support-tickets")) {
      setSupportTicketsOpen(true)
      setActiveSection("support-tickets")
    } else {
      setActiveSection("")
    }
  }, [pathname])

  // Define which features are implemented and which are coming soon
  const comingSoonFeatures = [
    "/admin/recruitment",
    "/admin/training",
    "/admin/events-meetings",
    "/admin/payroll",
    "/admin/project-management",
    "/admin/finance",
    "/admin/assets",
    "/admin/file-manager",
  ]

  const isComingSoon = (path: string) => comingSoonFeatures.includes(path)

  // Check if a menu item is active
  const isActive = (href: string) => {
    if (href === "/admin" && pathname === "/admin") {
      return true
    }
    return pathname.startsWith(href) && href !== "/admin"
  }

  // Check if a submenu has an active item
  const hasActiveChild = (items?: NavItem[]) => {
    if (!items) return false
    return items.some((item) => isActive(item.href) || hasActiveChild(item.submenu))
  }

  // Render a navigation item
  const renderNavItem = (item: NavItem) => {
    const active = isActive(item.href)
    const hasSubmenu = item.submenu && item.submenu.length > 0
    const isSubmenuOpen = openMenus[item.title] || hasActiveChild(item.submenu)

    return (
      <li key={item.title} className={cn("my-1", hasSubmenu && "flex flex-col")}>
        {hasSubmenu ? (
          <>
            <button
              onClick={() => toggleSubmenu(item.title)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                hasActiveChild(item.submenu)
                  ? "bg-[#008751]/10 text-[#008751]"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900",
              )}
            >
              {item.icon}
              <span className={cn("flex-1 truncate", !isSidebarOpen && "hidden")}>{item.title}</span>
              {isSidebarOpen &&
                (isSubmenuOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />)}
            </button>
            {isSubmenuOpen && isSidebarOpen && (
              <ul className="ml-6 mt-1 space-y-1 border-l border-gray-200 pl-2">
                {item.submenu?.map((subItem) => (
                  <li key={subItem.title}>
                    <Link
                      href={subItem.href}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        isActive(subItem.href)
                          ? "bg-[#008751]/10 text-[#008751]"
                          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900",
                      )}
                      onClick={() => {
                        if (window.innerWidth < 768) {
                          closeSidebar()
                        }
                      }}
                    >
                      <span className="flex-1 truncate">{subItem.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <Link
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-[#008751]/10 text-[#008751]" : "text-gray-700 hover:bg-gray-100 hover:text-gray-900",
            )}
            onClick={() => {
              if (window.innerWidth < 768) {
                closeSidebar()
              }
            }}
          >
            {item.icon}
            <span className={cn("flex-1 truncate", !isSidebarOpen && "hidden")}>{item.title}</span>
          </Link>
        )}
      </li>
    )
  }

  const sidebarContent = (
    <div className="flex-1 py-5 flex flex-col justify-between">
      <nav className="px-3 space-y-0.5">
        <TooltipProvider delayDuration={0}>
          {/* {navItems.map((item) => {
            const isActive = item.isDropdown
              ? item.subItems?.some((subItem) => pathname === subItem.href) || activeSection === item.section
              : pathname === item.href

            return (
              <div key={item.title}>
                <Tooltip delayDuration={collapsed ? 100 : 1000000}>
                  <TooltipTrigger asChild>
                    {item.isDropdown ? (
                      <button
                        onClick={item.toggle}
                        className={cn(
                          "flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm font-medium transition-all",
                          isActive
                            ? "bg-[#008751]/10 text-[#008751] font-semibold"
                            : "text-gray-700 hover:bg-[#008751]/5 hover:text-[#008751]",
                        )}
                      >
                        <div className="flex items-center">
                          <item.icon className={cn("h-5 w-5", isActive ? "text-[#008751]" : "text-gray-500")} />
                          {!collapsed && <span className="ml-3">{item.title}</span>}
                        </div>
                        {!collapsed &&
                          (item.isOpen ? (
                            <ChevronUp className={cn("h-4 w-4", isActive ? "text-[#008751]" : "text-gray-500")} />
                          ) : (
                            <ChevronDown className={cn("h-4 w-4", isActive ? "text-[#008751]" : "text-gray-500")} />
                          ))}
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all",
                          isActive
                            ? "bg-[#008751]/10 text-[#008751] font-semibold"
                            : "text-gray-700 hover:bg-gray-100 hover:text-[#008751]",
                        )}
                      >
                        <item.icon className={cn("h-5 w-5", isActive ? "text-[#008751]" : "text-gray-500")} />
                        {!collapsed && (
                          <div className="ml-3 flex items-center justify-between w-full">
                            <span>{item.title}</span>
                            {item.comingSoon && (
                              <Badge
                                variant="outline"
                                className="ml-2 text-xs bg-amber-50 text-amber-700 border-amber-200"
                              >
                                Soon
                              </Badge>
                            )}
                          </div>
                        )}
                      </Link>
                    )}
                  </TooltipTrigger>
                  {collapsed && (
                    <TooltipContent side="right">
                      <div className="flex items-center">
                        {item.title}
                        {item.comingSoon && (
                          <Badge variant="outline" className="ml-2 text-xs bg-amber-50 text-amber-700 border-amber-200">
                            Soon
                          </Badge>
                        )}
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>

                {/* Render sub-items if this is a dropdown and it's open */}
          {/* {item.isDropdown && item.isOpen && !collapsed && (
                  <div className="ml-9 mt-1 space-y-1 border-l-2 border-gray-100 pl-2">
                    {item.subItems?.map((subItem) => {
                      const isSubItemActive = pathname === subItem.href
                      const isSubItemComingSoon = isComingSoon(subItem.href)

                      return (
                        <Link
                          key={subItem.title}
                          href={subItem.href}
                          className={cn(
                            "flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all",
                            isSubItemActive
                              ? "bg-[#008751]/5 text-[#008751] font-semibold"
                              : "text-gray-600 hover:bg-[#008751]/5 hover:text-[#008751]",
                          )}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span>{subItem.title}</span>
                            {isSubItemComingSoon && (
                              <Badge
                                variant="outline"
                                className="ml-2 text-xs bg-amber-50 text-amber-700 border-amber-200"
                              >
                                Soon
                              </Badge>
                            )}
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })} */}

          {/* Setup Section */}
          {/* <div className="mt-6 pt-6 border-t border-gray-100">
            <h3
              className={cn(
                "px-3 text-xs font-bold text-[#008751]/70 uppercase tracking-wider",
                collapsed ? "text-center" : "",
              )}
            >
              {!collapsed && "System Setup"}
            </h3>
            <div className="mt-2 space-y-1">
              {setupItems.map((item) => {
                const isActive =
                  pathname === "/admin/setup" &&
                  item.href.includes(new URL(item.href, "http://localhost").searchParams.get("tab") || "")
                return (
                  <Tooltip key={item.href} delayDuration={collapsed ? 100 : 1000000}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all",
                          isActive
                            ? "bg-[#008751]/10 text-[#008751] font-semibold"
                            : "text-gray-700 hover:bg-[#008751]/10 hover:text-[#008751]",
                        )}
                      >
                        <item.icon className={cn("h-5 w-5", isActive ? "text-[#008751]" : "text-gray-500")} />
                        {!collapsed && <span className="ml-3">{item.title}</span>}
                      </Link>
                    </TooltipTrigger>
                    {collapsed && <TooltipContent side="right">{item.title}</TooltipContent>}
                  </Tooltip>
                )
              })}
            </div>
          </div> */}
        </TooltipProvider>
      </nav>

      {/* <div className="px-3 space-y-1 mt-6">
        <TooltipProvider delayDuration={0}>
          <Tooltip delayDuration={collapsed ? 100 : 1000000}>
            <TooltipTrigger asChild>
              <Link
                href="/admin/logout"
                className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 transition-all"
              >
                <LogOut className="h-5 w-5 text-gray-500" />
                {!collapsed && <span className="ml-3">Logout</span>}
              </Link>
            </TooltipTrigger>
            {collapsed && <TooltipContent side="right">Logout</TooltipContent>}
          </Tooltip>
        </TooltipProvider>
      </div> */}
    </div>
  )

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-gray-200 bg-white transition-all duration-300 md:z-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0 md:w-[70px]",
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-gray-200 px-4">
        <div className="relative h-9 w-9 overflow-hidden rounded-full bg-[#008751] flex items-center justify-center">
          <Image src="/images/ippis-logo.jpeg" alt="IPPIS Logo" fill className="object-contain" />
        </div>
        <div className={cn("flex flex-col", !isSidebarOpen && "hidden")}>
          <h1 className="text-lg font-bold text-gray-900 leading-tight">IPPIS Admin</h1>
          <p className="text-xs text-gray-500">HR Management System</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        {loading ? (
          // Loading skeleton
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-10 w-full animate-pulse rounded-md bg-gray-100"></div>
            ))}
          </div>
        ) : (
          <ul className="space-y-1">
            {navItems.map(renderNavItem)}

            {systemSetupItems.length > 0 && (
              <>
                <li className="mt-6 px-3 py-2">
                  <div
                    className={cn(
                      "text-xs font-semibold text-gray-500 uppercase tracking-wider",
                      !isSidebarOpen && "hidden",
                    )}
                  >
                    SYSTEM SETUP
                  </div>
                </li>
                {systemSetupItems.map(renderNavItem)}
              </>
            )}
          </ul>
        )}
      </nav>
    </aside>
  )
}
