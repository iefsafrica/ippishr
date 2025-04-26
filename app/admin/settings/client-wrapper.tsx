"use client"

import dynamic from "next/dynamic"
import { Suspense } from "react"

// Import the content component with SSR disabled
const SettingsContent = dynamic(() => import("./settings-content"), {
  ssr: false,
  loading: () => <div className="p-8 text-center">Loading settings...</div>,
})

export default function ClientWrapper() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading settings...</div>}>
      <SettingsContent />
    </Suspense>
  )
}
