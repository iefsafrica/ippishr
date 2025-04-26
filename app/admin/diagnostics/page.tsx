"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, CheckCircle, AlertCircle, Database, TableProperties } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

export default function DiagnosticsPage() {
  const [loading, setLoading] = useState(false)
  const [setupLoading, setSetupLoading] = useState(false)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const checkTables = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/admin/diagnostics/tables")
      const result = await response.json()

      if (result.success) {
        setData(result)
      } else {
        setError(result.error || "Failed to retrieve database information")
      }
    } catch (err) {
      setError("An error occurred while checking the database")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const setupTables = async () => {
    setSetupLoading(true)

    try {
      const response = await fetch("/api/admin/setup-tables", {
        method: "POST",
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Success",
          description: "Database tables created successfully",
        })
        // Refresh the table data
        await checkTables()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to create database tables",
          variant: "destructive",
        })
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An error occurred while setting up the database",
        variant: "destructive",
      })
      console.error(err)
    } finally {
      setSetupLoading(false)
    }
  }

  useEffect(() => {
    checkTables()
  }, [])

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Database Diagnostics</h1>

      <div className="mb-6 flex gap-4">
        <Button onClick={checkTables} disabled={loading} className="flex items-center gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
          Refresh Database Info
        </Button>

        <Button onClick={setupTables} disabled={setupLoading} variant="outline" className="flex items-center gap-2">
          {setupLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <TableProperties className="h-4 w-4" />}
          Setup Required Tables
        </Button>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {data && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Database Tables</CardTitle>
              <CardDescription>Found {data.tables.length} tables in the database</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.tables.map((table: string) => (
                  <div key={table} className="p-3 border rounded-md flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>{table}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending Employees</CardTitle>
              <CardDescription>Found {data.pendingEmployeesCount} pending employees in the database</CardDescription>
            </CardHeader>
            <CardContent>
              <Alert variant={data.pendingEmployeesCount > 0 ? "default" : "warning"}>
                {data.pendingEmployeesCount > 0 ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertTitle>
                  {data.pendingEmployeesCount > 0 ? "Pending employees found" : "No pending employees found"}
                </AlertTitle>
                <AlertDescription>
                  {data.pendingEmployeesCount > 0
                    ? `There are ${data.pendingEmployeesCount} pending employees in the database.`
                    : "No pending employees were found in the database. Try importing employees first."}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {Object.keys(data.tableStructures).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Table Structures</CardTitle>
                <CardDescription>Structure of key tables in the database</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(data.tableStructures).map(([tableName, columns]: [string, any]) => (
                    <div key={tableName} className="space-y-2">
                      <h3 className="text-lg font-medium">{tableName}</h3>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead>
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Column
                              </th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Type
                              </th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Nullable
                              </th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Default
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {columns.map((column: any, index: number) => (
                              <tr key={index} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                                <td className="px-4 py-2 text-sm">{column.column_name}</td>
                                <td className="px-4 py-2 text-sm">{column.data_type}</td>
                                <td className="px-4 py-2 text-sm">{column.is_nullable}</td>
                                <td className="px-4 py-2 text-sm">{column.column_default || "-"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
