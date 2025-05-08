import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import {
  BarChart3,
  Calendar,
  ClipboardList,
  CreditCard,
  DollarSign,
  FileText,
  FolderKanban,
  GraduationCap,
  Users,
  Wallet,
} from "lucide-react"

export default function HRReportsPage() {
  const reportTypes = [
    {
      title: "Attendance Report",
      description: "View and analyze employee attendance patterns",
      href: "/admin/hr-reports/attendance",
      icon: <Calendar className="h-8 w-8 text-blue-500" />,
    },
    {
      title: "Training Report",
      description: "Track training completion and effectiveness",
      href: "/admin/hr-reports/training",
      icon: <GraduationCap className="h-8 w-8 text-purple-500" />,
    },
    {
      title: "Project Report",
      description: "Monitor project progress and resource allocation",
      href: "/admin/hr-reports/project",
      icon: <FolderKanban className="h-8 w-8 text-green-500" />,
    },
    {
      title: "Task Report",
      description: "Analyze task completion rates and timelines",
      href: "/admin/hr-reports/task",
      icon: <ClipboardList className="h-8 w-8 text-amber-500" />,
    },
    {
      title: "Employees Report",
      description: "Comprehensive employee data and demographics",
      href: "/admin/hr-reports/employees",
      icon: <Users className="h-8 w-8 text-indigo-500" />,
    },
    {
      title: "Account Report",
      description: "Financial account summaries and balances",
      href: "/admin/hr-reports/account",
      icon: <CreditCard className="h-8 w-8 text-red-500" />,
    },
    {
      title: "Expense Report",
      description: "Track and analyze organizational expenses",
      href: "/admin/hr-reports/expense",
      icon: <DollarSign className="h-8 w-8 text-orange-500" />,
    },
    {
      title: "Deposit Report",
      description: "Monitor financial deposits and transactions",
      href: "/admin/hr-reports/deposit",
      icon: <Wallet className="h-8 w-8 text-teal-500" />,
    },
    {
      title: "Transaction Report",
      description: "View detailed financial transaction history",
      href: "/admin/hr-reports/transaction",
      icon: <BarChart3 className="h-8 w-8 text-cyan-500" />,
    },
    {
      title: "Pension Report",
      description: "Track pension contributions and distributions",
      href: "/admin/hr-reports/pension",
      icon: <FileText className="h-8 w-8 text-pink-500" />,
    },
  ]

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {reportTypes.map((report) => (
        <Link key={report.title} href={report.href} className="block">
          <Card className="h-full transition-all hover:border-green-500 hover:shadow-md">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{report.title}</CardTitle>
                {report.icon}
              </div>
              <CardDescription>{report.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Click to view detailed report</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
