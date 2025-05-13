"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, CheckCircle, AlertCircle, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
// Import the HelpCleanupButton component
import { HelpCleanupButton } from "./help-cleanup-button"
import { MigratePendingTableButton } from "./migrate-pending-table-button"
import { RemoveNameColumnButton } from "./remove-name-column-button"
import { RearrangeColumnsButton } from "./rearrange-columns-button"
import { SetupAdminSystemButton } from "../components/setup-admin-system-button"

interface SettingsProps {
  initialSettings?: any
}

export function SettingsContent({ initialSettings = {} }: SettingsProps) {
  const [settings, setSettings] = useState({
    emailNotifications: initialSettings.emailNotifications ?? true,
    systemNotifications: initialSettings.systemNotifications ?? true,
    documentVerificationMode: initialSettings.documentVerificationMode ?? "manual",
    systemName: initialSettings.systemName ?? "IPPIS Admin Portal",
    systemLogo: initialSettings.systemLogo ?? "",
    systemTheme: initialSettings.systemTheme ?? "light",
    systemLanguage: initialSettings.systemLanguage ?? "en",
    systemTimezone: initialSettings.systemTimezone ?? "Africa/Lagos",
    systemDateFormat: initialSettings.systemDateFormat ?? "DD/MM/YYYY",
    systemTimeFormat: initialSettings.systemTimeFormat ?? "HH:mm",
    systemCurrency: initialSettings.systemCurrency ?? "NGN",
    systemDecimalSeparator: initialSettings.systemDecimalSeparator ?? ".",
    systemThousandSeparator: initialSettings.systemThousandSeparator ?? ",",
  })

  const [testEmailAddress, setTestEmailAddress] = useState("")
  const [saving, setSaving] = useState(false)
  const [testingEmail, setTestingEmail] = useState(false)
  const [emailTestResult, setEmailTestResult] = useState<{
    success?: boolean
    message?: string
    error?: string
    details?: any
  } | null>(null)
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("general")

  const handleChange = (field: string, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...settings,
          updatedBy: "admin", // Add the updatedBy field required by the API
        }),
      })

      if (!response.ok) {
        throw new Error(`Failed to save settings: ${response.status}`)
      }

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Settings saved",
          description: "Your settings have been saved successfully.",
        })
      } else {
        throw new Error(data.error || "Failed to save settings")
      }
    } catch (error) {
      console.error("Error saving settings:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save settings",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleTestEmail = async () => {
    if (!testEmailAddress) {
      toast({
        title: "Error",
        description: "Please enter an email address for testing.",
        variant: "destructive",
      })
      return
    }

    setTestingEmail(true)
    setEmailTestResult(null)

    try {
      const response = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: testEmailAddress }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to send test email")
      }

      setEmailTestResult({
        success: true,
        message: "Test email sent successfully! Please check your inbox.",
        details: data.details,
      })

      toast({
        title: "Success",
        description: "Test email sent successfully! Please check your inbox.",
      })
    } catch (error) {
      console.error("Error sending test email:", error)

      setEmailTestResult({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send test email",
      })

      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send test email",
        variant: "destructive",
      })
    } finally {
      setTestingEmail(false)
    }
  }

  const resetEmailTest = () => {
    setEmailTestResult(null)
  }

  return (
    <div className="container mx-auto py-4">
      <Tabs defaultValue="general" onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="database">Database</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Manage general application settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="systemName">System Name</Label>
                <Input
                  id="systemName"
                  value={settings.systemName}
                  onChange={(e) => handleChange("systemName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="systemLogo">System Logo URL</Label>
                <Input
                  id="systemLogo"
                  value={settings.systemLogo}
                  onChange={(e) => handleChange("systemLogo", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="systemLanguage">Language</Label>
                <Select
                  value={settings.systemLanguage}
                  onValueChange={(value) => handleChange("systemLanguage", value)}
                >
                  <SelectTrigger id="systemLanguage">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="ha">Hausa</SelectItem>
                    <SelectItem value="ig">Igbo</SelectItem>
                    <SelectItem value="yo">Yoruba</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="systemTimezone">Timezone</Label>
                <Select
                  value={settings.systemTimezone}
                  onValueChange={(value) => handleChange("systemTimezone", value)}
                >
                  <SelectTrigger id="systemTimezone">
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Africa/Lagos">Africa/Lagos</SelectItem>
                    <SelectItem value="Africa/Abuja">Africa/Abuja</SelectItem>
                    <SelectItem value="UTC">UTC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle>Email Settings</CardTitle>
              <CardDescription>Configure email server settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="testEmail">Test Email Configuration</Label>
                <div className="flex space-x-2">
                  <Input
                    id="testEmail"
                    type="email"
                    placeholder="Enter email address for testing"
                    value={testEmailAddress}
                    onChange={(e) => setTestEmailAddress(e.target.value)}
                    disabled={testingEmail}
                  />
                  <Button onClick={handleTestEmail} disabled={testingEmail || !testEmailAddress}>
                    {testingEmail ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Test"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Send a test email to verify your email configuration.
                </p>
              </div>

              {emailTestResult && (
                <div className="mt-4">
                  {emailTestResult.success ? (
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertTitle className="text-green-800">Success!</AlertTitle>
                      <AlertDescription className="text-green-700">
                        {emailTestResult.message}
                        {emailTestResult.details && (
                          <div className="mt-2 text-xs">
                            <p>Sent to: {emailTestResult.details.to}</p>
                            <p>From: {emailTestResult.details.from}</p>
                            <p>Subject: {emailTestResult.details.subject}</p>
                          </div>
                        )}
                      </AlertDescription>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2 text-green-700 border-green-300 hover:bg-green-100"
                        onClick={resetEmailTest}
                      >
                        <RefreshCw className="mr-2 h-3 w-3" />
                        Test Again
                      </Button>
                    </Alert>
                  ) : (
                    <Alert className="bg-red-50 border-red-200">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertTitle className="text-red-800">Error</AlertTitle>
                      <AlertDescription className="text-red-700">{emailTestResult.error}</AlertDescription>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2 text-red-700 border-red-300 hover:bg-red-100"
                        onClick={resetEmailTest}
                      >
                        <RefreshCw className="mr-2 h-3 w-3" />
                        Try Again
                      </Button>
                    </Alert>
                  )}
                </div>
              )}

              <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-md">
                <h3 className="text-sm font-medium text-blue-800 mb-2">Email Configuration</h3>
                <p className="text-xs text-blue-700">
                  Email settings are configured using environment variables. If you need to change these settings,
                  please update the environment variables in your Vercel project settings.
                </p>
                <ul className="mt-2 text-xs text-blue-700 list-disc list-inside">
                  <li>EMAIL_SERVER: SMTP server address</li>
                  <li>EMAIL_PORT: SMTP server port</li>
                  <li>EMAIL_USER: SMTP username</li>
                  <li>EMAIL_PASS: SMTP password</li>
                  <li>EMAIL_FROM: Default sender email address</li>
                  <li>EMAIL_REPLY_TO: Reply-to email address (optional)</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="database">
          <Card>
            <CardHeader>
              <CardTitle>Database Management</CardTitle>
              <CardDescription>Manage database schema and migrations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Pending Table Migration</CardTitle>
                    <CardDescription>Update the pending employees table schema</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <MigratePendingTableButton />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Remove Name Column</CardTitle>
                    <CardDescription>Remove deprecated name column from tables</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RemoveNameColumnButton />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Rearrange Columns</CardTitle>
                    <CardDescription>Optimize column order in database tables</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RearrangeColumnsButton />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Help Tables Cleanup</CardTitle>
                    <CardDescription>Clean up unused help and documentation tables</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <HelpCleanupButton />
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle>System Administration</CardTitle>
              <CardDescription>Advanced system configuration options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Admin System Setup</CardTitle>
                    <CardDescription>Set up navigation and page information</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <SetupAdminSystemButton />
                  </CardContent>
                </Card>

                {/* Other system admin cards */}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
