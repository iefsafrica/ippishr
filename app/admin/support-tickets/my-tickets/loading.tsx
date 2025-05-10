import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function Loading() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-80 mt-2" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="flex items-center space-x-4">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-32" />
      </div>

      <Skeleton className="h-12 w-full max-w-2xl" />

      <Card>
        <CardHeader className="px-6 py-4">
          <div className="grid grid-cols-12">
            <Skeleton className="h-5 w-full col-span-5" />
            <Skeleton className="h-5 w-full col-span-2" />
            <Skeleton className="h-5 w-full col-span-2" />
            <Skeleton className="h-5 w-full col-span-2" />
            <Skeleton className="h-5 w-full col-span-1" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="grid grid-cols-12 items-center px-6 py-4">
                <div className="col-span-5 flex items-center space-x-4">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div>
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-24 mt-1" />
                  </div>
                </div>
                <div className="col-span-2">
                  <Skeleton className="h-6 w-20" />
                </div>
                <div className="col-span-2">
                  <Skeleton className="h-6 w-16" />
                </div>
                <div className="col-span-2">
                  <Skeleton className="h-5 w-24" />
                </div>
                <div className="col-span-1">
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
