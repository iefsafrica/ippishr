"use client"

import { useEffect, useRef, useState } from "react"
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
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let chartId: string | null = null

    const createChart = async () => {
      // Only proceed if we have data and a canvas reference
      if (!data || !chartRef.current) {
        setLoading(false)
        return
      }

      const ctx = chartRef.current.getContext("2d")
      if (!ctx) {
        setError("Could not get canvas context")
        setLoading(false)
        return
      }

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

        // Dynamically import Chart.js
        const ChartModule = await import("chart.js/auto")
        const Chart = ChartModule.default

        // Create new chart with safe defaults
        chartInstance.current = new Chart(ctx, {
          type: "line",
          data: {
            labels: data.labels || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            datasets: data.datasets.map((dataset, index) => ({
              label: dataset.label || `Dataset ${index + 1}`,
              data: dataset.data || [0, 0, 0, 0, 0, 0],
              borderColor: index === 0 ? "rgb(59, 130, 246)" : "rgb(99, 102, 241)",
              backgroundColor: index === 0 ? "rgba(59, 130, 246, 0.1)" : "rgba(99, 102, 241, 0.1)",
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
                labels: {
                  color: "#000000",
                  font: {
                    weight: "bold",
                  },
                },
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
                ticks: {
                  color: "#000000",
                },
              },
              y: {
                beginAtZero: true,
                grid: {
                  color: "rgba(0, 0, 0, 0.05)",
                },
                ticks: {
                  precision: 0,
                  color: "#000000",
                },
              },
            },
          },
        })

        setLoading(false)
      } catch (error) {
        console.error("Error initializing chart:", error)
        setError("Failed to initialize chart")
        setLoading(false)

        // Create a fallback display
        if (ctx) {
          ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
          ctx.font = "14px Arial"
          ctx.fillStyle = "#000000"
          ctx.textAlign = "center"
          ctx.fillText("Chart could not be loaded", ctx.canvas.width / 2, ctx.canvas.height / 2)
        }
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

  if (loading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <Skeleton className="h-[250px] w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 font-medium">{error}</p>
          <p className="text-sm text-gray-500 mt-2">Please try refreshing the page</p>
        </div>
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
