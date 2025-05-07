"use client"

import { useEffect, useRef } from "react"
import { Skeleton } from "@/components/ui/skeleton"

interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
  }[]
}

interface DashboardChartProps {
  data: ChartData | null
}

export function DashboardChart({ data }: DashboardChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<any>(null)

  useEffect(() => {
    // Clean up function to destroy chart instance
    const cleanupChart = () => {
      if (chartInstance.current) {
        chartInstance.current.destroy()
        chartInstance.current = null
      }
    }

    // Only proceed if we have data and a canvas reference
    if (!data || !chartRef.current) return cleanupChart

    const ctx = chartRef.current.getContext("2d")
    if (!ctx) return cleanupChart

    // Clean up any existing chart before creating a new one
    cleanupChart()

    // Use a unique ID for the chart
    const chartId = `chart-${Date.now()}`

    // Dynamically import Chart.js to avoid SSR issues
    const initChart = async () => {
      try {
        const ChartModule = await import("chart.js/auto")
        const Chart = ChartModule.default

        // Create new chart with a unique ID
        chartInstance.current = new Chart(ctx, {
          type: "line",
          data: {
            labels: data.labels,
            datasets: data.datasets.map((dataset) => ({
              label: dataset.label,
              data: dataset.data,
              borderColor: "rgb(99, 102, 241)",
              backgroundColor: "rgba(99, 102, 241, 0.1)",
              borderWidth: 2,
              tension: 0.3,
              fill: true,
            })),
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: true,
                position: "top",
              },
              tooltip: {
                mode: "index",
                intersect: false,
              },
            },
            scales: {
              x: {
                grid: {
                  display: false,
                },
              },
              y: {
                beginAtZero: true,
                grid: {
                  color: "rgba(0, 0, 0, 0.05)",
                },
                ticks: {
                  precision: 0,
                },
              },
            },
          },
        })
      } catch (error) {
        console.error("Error initializing chart:", error)
      }
    }

    initChart()

    // Clean up chart instance on unmount or when data changes
    return cleanupChart
  }, [data])

  if (!data) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <Skeleton className="h-[250px] w-full" />
      </div>
    )
  }

  return (
    <div className="h-[300px]">
      <canvas ref={chartRef} />
    </div>
  )
}
