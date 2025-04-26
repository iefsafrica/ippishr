"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { apiPost } from "@/lib/api-client"

export default function AdminSetupPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{
    success: boolean
    message: string
  } | null>(null)

  const setupAdminDatabase = async () => {
    setIsLoading(true)
    setResult(null)

    try {
      const token = prompt("Please enter the admin setup token:")

      if (!token) {
        setResult({
          success: false,
          message: "Setup token is required",
        })
        setIsLoading(false)
        return
      }

      // Using our API client utility
      const data = await apiPost(
        "/admin/db-setup",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      setResult({
        success: true,
        message: data.message || "Admin database setup completed successfully",
      })
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : "An unknown error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Admin Database Setup</CardTitle>
          <CardDescription>Initialize the admin database with required tables and default admin user</CardDescription>
        </CardHeader>
        <CardContent>
          {result && (
            <Alert className={result.success ? "bg-green-50" : "bg-red-50"}>
              {result.success ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-600" />
              )}
              <AlertTitle>{result.success ? "Success" : "Error"}</AlertTitle>
              <AlertDescription>{result.message}</AlertDescription>
            </Alert>
          )}

          <div className="mt-4">
            <p className="text-sm text-gray-500">
              This will create the necessary database tables for the admin dashboard, including:
            </p>
            <ul className="mt-2 list-disc pl-5 text-sm text-gray-500">
              <li>Admin users and authentication</li>
              <li>Dashboard notifications</li>
              <li>Widget configurations</li>
              <li>Permission settings</li>
            </ul>
            <p className="mt-2 text-sm font-medium text-amber-600">
              Note: This operation should only be performed once during initial setup.
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={setupAdminDatabase} disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Setting up...
              </>
            ) : (
              "Set Up Admin Database"
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
