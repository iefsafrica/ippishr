"use client"

import { useState } from "react"
import { FinanceCard } from "../components/finance-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Download,
  FileText,
  Printer,
  ChevronDown,
  Calendar,
  BarChart4,
  PieChart,
  LineChart,
} from "lucide-react"
import { format, subDays } from "date-fns"

// Mock data for account balances
const mockAccountBalances = [
  {
    id: "1",
    accountName: "Main Operating Account",
    accountNumber: "1234567890",
    bankName: "First National Bank",
    currentBalance: 125000.75,
    previousBalance: 120000.5,
    change: 5000.25,
    changePercentage: 4.17,
    currency: "NGN",
    lastUpdated: "2023-05-10T14:30:00",
  },
  {
    id: "2",
    accountName: "Payroll Account",
    accountNumber: "9876543210",
    bankName: "Zenith Bank",
    currentBalance: 85000.25,
    previousBalance: 95000.0,
    change: -9999.75,
    changePercentage: -10.53,
    currency: "NGN",
    lastUpdated: "2023-05-12T10:15:00",
  },
  {
    id: "3",
    accountName: "Tax Reserve",
    accountNumber: "5678901234",
    bankName: "Guaranty Trust Bank",
    currentBalance: 45000.0,
    previousBalance: 45000.0,
    change: 0,
    changePercentage: 0,
    currency: "NGN",
    lastUpdated: "2023-05-11T16:45:00",
  },
  {
    id: "4",
    accountName: "Capital Expenditure",
    accountNumber: "2468013579",
    bankName: "Access Bank",
    currentBalance: 250000.5,
    previousBalance: 200000.0,
    change: 50000.5,
    changePercentage: 25.0,
    currency: "NGN",
    lastUpdated: "2023-05-09T11:20:00",
  },
  {
    id: "5",
    accountName: "Emergency Fund",
    accountNumber: "1357924680",
    bankName: "United Bank for Africa",
    currentBalance: 100000.0,
    previousBalance: 100000.0,
    change: 0,
    changePercentage: 0,
    currency: "NGN",
    lastUpdated: "2023-05-08T09:30:00",
  },
  {
    id: "6",
    accountName: "Foreign Currency Account",
    accountNumber: "8642097531",
    bankName: "Standard Chartered",
    currentBalance: 50000.0,
    previousBalance: 45000.0,
    change: 5000.0,
    changePercentage: 11.11,
    currency: "USD",
    lastUpdated: "2023-05-07T15:10:00",
  },
]

// Mock data for balance history
const generateBalanceHistory = (days: number) => {
  const history = []
  const today = new Date()

  for (let i = days; i >= 0; i--) {
    const date = subDays(today, i)
    const totalBalance = 600000 + Math.sin(i / 5) * 50000 + (Math.random() * 10000 - 5000)

    history.push({
      date: format(date, "yyyy-MM-dd"),
      formattedDate: format(date, "MMM d"),
      totalBalance: totalBalance,
    })
  }

  return history
}

const balanceHistory30Days = generateBalanceHistory(30)

export function AccountBalancesContent() {
  const [timeRange, setTimeRange] = useState("30days")
  const [chartType, setChartType] = useState("line")

  // Calculate summary statistics
  const totalCurrentBalance = mockAccountBalances.reduce((sum, account) => {
    if (account.currency === "NGN") {
      return sum + account.currentBalance
    }
    // Convert USD to NGN (example exchange rate)
    return sum + account.currentBalance * 1500
  }, 0)

  const totalPreviousBalance = mockAccountBalances.reduce((sum, account) => {
    if (account.currency === "NGN") {
      return sum + account.previousBalance
    }
    // Convert USD to NGN (example exchange rate)
    return sum + account.previousBalance * 1500
  }, 0)

  const totalChange = totalCurrentBalance - totalPreviousBalance
  const totalChangePercentage = (totalChange / totalPreviousBalance) * 100

  const positiveChangeAccounts = mockAccountBalances.filter((account) => account.change > 0).length
  const negativeChangeAccounts = mockAccountBalances.filter((account) => account.change < 0).length
  const noChangeAccounts = mockAccountBalances.filter((account) => account.change === 0).length

  const handleExportPDF = () => {
    console.log("Exporting to PDF")
    // Implement PDF export logic
  }

  const handleExportCSV = () => {
    console.log("Exporting to CSV")
    // Implement CSV export logic
  }

  const handlePrint = () => {
    console.log("Printing")
    window.print()
  }

  const getTimeRangeLabel = () => {
    switch (timeRange) {
      case "7days":
        return "Last 7 Days"
      case "30days":
        return "Last 30 Days"
      case "90days":
        return "Last 90 Days"
      case "1year":
        return "Last Year"
      default:
        return "Last 30 Days"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Account Balances</h1>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-1">
                <Download className="h-4 w-4" />
                Export
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportPDF} className="cursor-pointer">
                <FileText className="mr-2 h-4 w-4" />
                Export to PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportCSV} className="cursor-pointer">
                <FileText className="mr-2 h-4 w-4" />
                Export to CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handlePrint} className="cursor-pointer">
                <Printer className="mr-2 h-4 w-4" />
                Print
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FinanceCard
          title="Total Balance"
          value={totalCurrentBalance}
          isCurrency={true}
          currencySymbol="₦"
          icon={<Wallet className="h-4 w-4 text-gray-500" />}
          trend={totalChangePercentage}
          trendLabel="vs previous period"
          className="bg-white"
        />
        <FinanceCard
          title="Accounts with Increase"
          value={positiveChangeAccounts}
          icon={<TrendingUp className="h-4 w-4 text-green-500" />}
          description={`${positiveChangeAccounts} of ${mockAccountBalances.length} accounts`}
          className="bg-white"
        />
        <FinanceCard
          title="Accounts with Decrease"
          value={negativeChangeAccounts}
          icon={<TrendingDown className="h-4 w-4 text-red-500" />}
          description={`${negativeChangeAccounts} of ${mockAccountBalances.length} accounts`}
          className="bg-white"
        />
      </div>

      <Card className="bg-white">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-medium">Balance Trend - {getTimeRangeLabel()}</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={chartType === "line" ? "default" : "outline"}
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setChartType("line")}
            >
              <LineChart className="h-4 w-4" />
              <span className="sr-only">Line chart</span>
            </Button>
            <Button
              variant={chartType === "bar" ? "default" : "outline"}
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setChartType("bar")}
            >
              <BarChart4 className="h-4 w-4" />
              <span className="sr-only">Bar chart</span>
            </Button>
            <Button
              variant={chartType === "pie" ? "default" : "outline"}
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setChartType("pie")}
            >
              <PieChart className="h-4 w-4" />
              <span className="sr-only">Pie chart</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            {/* Chart would be rendered here */}
            <div className="flex items-center justify-center h-full border border-dashed border-gray-200 rounded-lg">
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  {chartType === "line" ? "Line" : chartType === "bar" ? "Bar" : "Pie"} chart showing balance trend over{" "}
                  {getTimeRangeLabel().toLowerCase()}
                </p>
                <p className="text-xs text-gray-400 mt-1">Chart visualization would be rendered here</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Account Balance Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account Name</TableHead>
                <TableHead>Bank</TableHead>
                <TableHead className="text-right">Current Balance</TableHead>
                <TableHead className="text-right">Previous Balance</TableHead>
                <TableHead className="text-right">Change</TableHead>
                <TableHead className="text-right">% Change</TableHead>
                <TableHead className="text-right">Last Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockAccountBalances.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium">{account.accountName}</TableCell>
                  <TableCell>{account.bankName}</TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: account.currency,
                    }).format(account.currentBalance)}
                  </TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: account.currency,
                    }).format(account.previousBalance)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={
                        account.change > 0 ? "text-green-600" : account.change < 0 ? "text-red-600" : "text-gray-600"
                      }
                    >
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: account.currency,
                        signDisplay: "always",
                      }).format(account.change)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={
                        account.changePercentage > 0
                          ? "text-green-600"
                          : account.changePercentage < 0
                            ? "text-red-600"
                            : "text-gray-600"
                      }
                    >
                      {account.changePercentage > 0 ? "+" : ""}
                      {account.changePercentage.toFixed(2)}%
                    </span>
                  </TableCell>
                  <TableCell className="text-right">{format(new Date(account.lastUpdated), "MMM d, yyyy")}</TableCell>
                </TableRow>
              ))}
              <TableRow className="font-medium bg-gray-50">
                <TableCell colSpan={2}>Total</TableCell>
                <TableCell className="text-right">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "NGN",
                  }).format(totalCurrentBalance)}
                </TableCell>
                <TableCell className="text-right">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "NGN",
                  }).format(totalPreviousBalance)}
                </TableCell>
                <TableCell className="text-right">
                  <span
                    className={totalChange > 0 ? "text-green-600" : totalChange < 0 ? "text-red-600" : "text-gray-600"}
                  >
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "NGN",
                      signDisplay: "always",
                    }).format(totalChange)}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span
                    className={
                      totalChangePercentage > 0
                        ? "text-green-600"
                        : totalChangePercentage < 0
                          ? "text-red-600"
                          : "text-gray-600"
                    }
                  >
                    {totalChangePercentage > 0 ? "+" : ""}
                    {totalChangePercentage.toFixed(2)}%
                  </span>
                </TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
