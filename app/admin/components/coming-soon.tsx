import type { ReactNode } from "react"
import { AlertTriangle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface ComingSoonProps {
  title: string
  description?: string
  children?: ReactNode
}

export default function ComingSoon({
  title,
  description = "This feature is currently under development and will be available soon.",
  children,
}: ComingSoonProps) {
  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-amber-800">{title} - Coming Soon</CardTitle>
          </div>
          <CardDescription className="text-amber-700">{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  )
}
