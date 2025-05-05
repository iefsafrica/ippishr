import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="p-6 space-y-6">
      <Skeleton className="h-8 w-64" />

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <Skeleton className="h-10 w-full md:w-64" />
        <Skeleton className="h-10 w-full md:w-48" />
        <Skeleton className="h-10 w-full md:w-48" />
        <Skeleton className="h-10 w-full md:w-48" />
      </div>

      <div className="border rounded-lg p-4">
        <div className="grid grid-cols-6 gap-4 mb-4">
          <Skeleton className="h-6 col-span-1" />
          <Skeleton className="h-6 col-span-1" />
          <Skeleton className="h-6 col-span-1" />
          <Skeleton className="h-6 col-span-1" />
          <Skeleton className="h-6 col-span-1" />
          <Skeleton className="h-6 col-span-1" />
        </div>

        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="grid grid-cols-6 gap-4 py-3">
            <Skeleton className="h-6 col-span-1" />
            <Skeleton className="h-6 col-span-1" />
            <Skeleton className="h-6 col-span-1" />
            <Skeleton className="h-6 col-span-1" />
            <Skeleton className="h-6 col-span-1" />
            <Skeleton className="h-6 col-span-1" />
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-64" />
      </div>
    </div>
  )
}
