"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { Chart } from "chart.js/auto"
import { api } from "@/lib/api"

interface DashboardChartProps {
  className?: string
}

export function DashboardChart({ className }: DashboardChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstanceRef = useRef<Chart | null>(null)
  const [data, setData] = useState(null)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const response = await api.get("/admin/dashboard/chart")
        setData(response.data)
      } catch (error) {
        console.error("Error fetching chart data:", error)
      }
    }

    fetchChartData()
  }, [])

  useEffect(() => {
    if (!chartRef.current || !data) return

    // Destroy previous chart instance if it exists
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy()
    }

    const ctx = chartRef.current.getContext("2d")
    if (!ctx) return

    // Create chart with safe defaults if data is missing
    const labels = data.labels || []
    const datasets = data.datasets || []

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
        <p>No chart data available</p>
      </div>
    )
  }

  return (
    <div className={cn("h-[300px] w-full", className)}>
      <canvas ref={chartRef} />
    </div>
  )
}
