"use client"

import { useEffect, useState } from "react"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Loader2 } from "lucide-react"

interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
  }[]
}

export function DashboardChart() {
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true)
      try {
        const response = await fetch("/api/admin/dashboard/chart")

        if (!response.ok) {
          throw new Error(`Failed to fetch chart data: ${response.status}`)
        }

        const data = await response.json()

        if (data.success && data.data) {
          setChartData(data.data)
        } else {
          throw new Error(data.error || "Failed to fetch chart data")
        }
      } catch (err) {
        console.error("Error fetching chart data:", err)
        setError(err instanceof Error ? err.message : "An unknown error occurred")
      } finally {
        setLoading(false)
      }
    }

    fetchChartData()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[300px]">
        <Loader2 className="h-6 w-6 text-gray-500 animate-spin mr-2" />
        <span>Loading chart data...</span>
      </div>
    )
  }

  if (error || !chartData) {
    return (
      <div className="flex justify-center items-center h-[300px] text-red-500">
        <p>Failed to load chart data. {error}</p>
      </div>
    )
  }

  // Transform the data for recharts
  const formattedData = chartData.labels.map((label, index) => {
    const dataPoint: Record<string, any> = { name: label }

    chartData.datasets.forEach((dataset) => {
      dataPoint[dataset.label] = dataset.data[index]
    })

    return dataPoint
  })

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={formattedData}>
        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
        <Tooltip />
        {chartData.datasets.map((dataset, index) => (
          <Bar
            key={dataset.label}
            dataKey={dataset.label}
            fill={index === 0 ? "#4f46e5" : "#22c55e"}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}
