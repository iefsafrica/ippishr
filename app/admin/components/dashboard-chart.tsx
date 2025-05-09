"use client"

import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    borderColor: string
    backgroundColor: string
  }[]
}

interface DashboardChartProps {
  data: ChartData
}

export default function DashboardChart({ data }: DashboardChartProps) {
  const [chartData, setChartData] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      // Transform the data format for recharts
      const transformedData = data.labels.map((label, index) => {
        const dataPoint: any = { name: label }
        data.datasets.forEach((dataset) => {
          dataPoint[dataset.label] = dataset.data[index]
        })
        return dataPoint
      })

      setChartData(transformedData)
    } catch (err) {
      console.error("Error transforming chart data:", err)
      setError("Failed to load chart data")
    }
  }, [data])

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-md border border-gray-200">
        <p className="text-gray-500">Unable to load chart data. Please try again later.</p>
      </div>
    )
  }

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-md border border-gray-200">
        <p className="text-gray-500">Loading chart data...</p>
      </div>
    )
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" stroke="#888888" fontSize={12} />
          <YAxis stroke="#888888" fontSize={12} />
          <Tooltip />
          <Legend />
          {data.datasets.map((dataset, index) => (
            <Line
              key={index}
              type="monotone"
              dataKey={dataset.label}
              stroke={dataset.borderColor}
              activeDot={{ r: 8 }}
              strokeWidth={2}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
