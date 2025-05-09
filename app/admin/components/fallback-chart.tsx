export function FallbackChart() {
  return (
    <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-md border border-gray-200">
      <div className="text-center">
        <p className="text-lg font-medium text-gray-700">Chart data unavailable</p>
        <p className="text-sm text-gray-500 mt-1">Please try refreshing the page</p>
      </div>
    </div>
  )
}
