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
    let chartId: string | null = null

    const createChart = async () => {
      // Only proceed if we have data and a canvas reference
      if (!data || !chartRef.current) return

      const ctx = chartRef.current.getContext("2d")
      if (!ctx) return

      try {
        // Ensure any existing chart is destroyed first
        if (chartInstance.current) {
          chartInstance.current.destroy()
          chartInstance.current = null
        }

        // Wait a small amount of time to ensure cleanup is complete
        await new Promise((resolve) => setTimeout(resolve, 50))

        // Generate a unique ID for this chart instance
        chartId = `chart-${Math.random().toString(36).substring(2, 9)}`

        const ChartModule = await import("chart.js/auto")
        const Chart = ChartModule.default

        // Register the chart with the unique ID
        Chart.register({
          id: chartId,
        })

        // Create new chart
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

    // Create the chart
    createChart()

    // Clean up function
    return () => {
      if (chartInstance.current) {
        try {
          chartInstance.current.destroy()
          chartInstance.current = null
        } catch (error) {
          console.error("Error destroying chart:", error)
        }
      }

      // Unregister the chart ID if it was created
      if (chartId) {
        try {
          const ChartModule = require("chart.js/auto")
          const Chart = ChartModule.default
          Chart.unregister(chartId)
        } catch (error) {
          // Ignore errors during cleanup
        }
      }
    }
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
      <div key={data ? JSON.stringify(data) : "loading"} className="h-full w-full">
        <canvas ref={chartRef} />
      </div>
    </div>
  )
}
