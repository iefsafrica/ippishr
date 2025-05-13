"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface MobileContextType {
  isMobile: boolean
  isSidebarOpen: boolean
  toggleSidebar: () => void
  openSidebar: () => void
  closeSidebar: () => void
}

const MobileContext = createContext<MobileContextType>({
  isMobile: false,
  isSidebarOpen: true,
  toggleSidebar: () => {},
  openSidebar: () => {},
  closeSidebar: () => {},
})

export function MobileProvider({ children }: { children: ReactNode }) {
  const [isMobile, setIsMobile] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  useEffect(() => {
    // Check if we're on the client side
    if (typeof window !== "undefined") {
      const checkMobile = () => {
        setIsMobile(window.innerWidth < 768)
        // Close sidebar by default on mobile
        if (window.innerWidth < 768) {
          setIsSidebarOpen(false)
        } else {
          setIsSidebarOpen(true)
        }
      }

      // Initial check
      checkMobile()

      // Add resize listener
      window.addEventListener("resize", checkMobile)

      // Cleanup
      return () => window.removeEventListener("resize", checkMobile)
    }
  }, [])

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev)
  }

  const openSidebar = () => {
    setIsSidebarOpen(true)
  }

  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  return (
    <MobileContext.Provider value={{ isMobile, isSidebarOpen, toggleSidebar, openSidebar, closeSidebar }}>
      {children}
    </MobileContext.Provider>
  )
}

export const useMobile = () => useContext(MobileContext)
