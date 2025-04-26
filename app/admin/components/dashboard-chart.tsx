"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { Chart } from "chart.js/auto"

interface DashboardChartProps {
  className?: string
  data?: {
    labels: string[]
    datasets: {
      label: string
      data: number[]
    }[]
  }
}

export function DashboardChart({ className, data }: DashboardChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstanceRef = useRef<Chart | null>(null)

  useEffect(() => {
    if (!chartRef.current) return

    // Destroy previous chart instance if it exists
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy()
    }

    const ctx = chartRef.current.getContext("2d")
    if (!ctx) return

    // Create chart with safe defaults if data is missing
    const labels = data?.labels || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
    const datasets = data?.datasets || [
      {
        label: "No Data",
        data: [0, 0, 0, 0, 0, 0],
      },
    ]

    // Create the chart
    chartInstanceRef.current = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: datasets.map((dataset, index) => ({
          label: dataset.label,
          data: dataset.data,
          backgroundColor: index === 0 ? "rgba(34, 197, 94, 0.7)" : "rgba(59, 130, 246, 0.7)",
          borderColor: index === 0 ? "rgb(34, 197, 94)" : "rgb(59, 130, 246)",
          borderWidth: 1,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
          },
        },
        plugins: {
          legend: {
            position: "top",
          },
        },
      },
    })

    // Cleanup function
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy()
      }
    }
  }, [data])

  if (!data) {
    return (
      <div className="h-[300px] flex items-center justify-center text-gray-500">
        <p>Loading chart data...</p>
      </div>
    )
  }

  return (
    <div className={cn("h-[300px] w-full", className)}>
      <canvas ref={chartRef} />
    </div>
  )
}
