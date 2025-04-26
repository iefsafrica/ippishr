"use client"

import { Suspense } from "react"
import PendingContent from "./pending-content"
import { Loader2 } from "lucide-react"

export default function ClientWrapper() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PendingContent />
    </Suspense>
  )
}

function LoadingState() {
  return (
    <div className="flex h-[50vh] w-full items-center justify-center">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading pending employees...</p>
      </div>
    </div>
  )
}
