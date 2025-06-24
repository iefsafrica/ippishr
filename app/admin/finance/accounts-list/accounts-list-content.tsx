"use client";
import React from 'react';
import { useState } from "react"
import { FinanceDataTable } from "../components/finance-data-table"
import { FinanceFormDialog } from "../components/finance-form-dialog"
import { FinanceDetailsDialog } from "../components/finance-details-dialog"
import { FinanceCard } from "../components/finance-card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Wallet, CreditCard, Building, Plus } from "lucide-react"
import { format } from "date-fns"
import axios from 'axios';
import { toast } from 'sonner';
import { JSX } from 'react/jsx-runtime';



// Mock data for accounts
const mockAccounts = [
  {
    id: "1",
    accountName: "Main Operating Account",
    accountNumber: "1234567890",
    bankName: "First National Bank",
    accountType: "checking",
    balance: 125000.75,
    currency: "NGN",
    openingDate: "2023-01-15",
    status: "active",
    description: "Primary operating account for day-to-day expenses",
    branchCode: "FNB001",
    swiftCode: "FNBNGLA",
    lastUpdated: "2023-05-10T14:30:00",
  },
  {
    id: "2",
    accountName: "Payroll Account",
    accountNumber: "9876543210",
    bankName: "Zenith Bank",
    accountType: "checking",
    balance: 85000.25,
    currency: "NGN",
    openingDate: "2023-02-01",
    status: "active",
    description: "Dedicated account for employee payroll",
    branchCode: "ZNB002",
    swiftCode: "ZENIBGLA",
    lastUpdated: "2023-05-12T10:15:00",
  },
  {
    id: "3",
    accountName: "Tax Reserve",
    accountNumber: "5678901234",
    bankName: "Guaranty Trust Bank",
    accountType: "savings",
    balance: 45000.0,
    currency: "NGN",
    openingDate: "2023-01-20",
    status: "active",
    description: "Account for tax payments and reserves",
    branchCode: "GTB003",
    swiftCode: "GTBINGLA",
    lastUpdated: "2023-05-11T16:45:00",
  },
  {
    id: "4",
    accountName: "Capital Expenditure",
    accountNumber: "2468013579",
    bankName: "Access Bank",
    accountType: "savings",
    balance: 250000.5,
    currency: "NGN",
    openingDate: "2023-03-05",
    status: "active",
    description: "Reserved for major capital expenditures",
    branchCode: "ACC004",
    swiftCode: "ABNGNGLA",
    lastUpdated: "2023-05-09T11:20:00",
  },
  {
    id: "5",
    accountName: "Emergency Fund",
    accountNumber: "1357924680",
    bankName: "United Bank for Africa",
    accountType: "savings",
    balance: 100000.0,
    currency: "NGN",
    openingDate: "2023-02-15",
    status: "active",
    description: "Emergency fund for unexpected expenses",
    branchCode: "UBA005",
    swiftCode: "UNAFNGLA",
    lastUpdated: "2023-05-08T09:30:00",
  },
  {
    id: "6",
    accountName: "Foreign Currency Account",
    accountNumber: "8642097531",
    bankName: "Standard Chartered",
    accountType: "checking",
    balance: 50000.0,
    currency: "USD",
    openingDate: "2023-04-01",
    status: "active",
    description: "Account for international transactions",
    branchCode: "STC006",
    swiftCode: "SCBLNGLA",
    lastUpdated: "2023-05-07T15:10:00",
  },
  {
    id: "7",
    accountName: "Petty Cash Account",
    accountNumber: "9753108642",
    bankName: "Fidelity Bank",
    accountType: "checking",
    balance: 15000.0,
    currency: "NGN",
    openingDate: "2023-03-15",
    status: "active",
    description: "Account for small office expenses",
    branchCode: "FDB007",
    swiftCode: "FIDELNGLA",
    lastUpdated: "2023-05-06T13:25:00",
  },
  {
    id: "8",
    accountName: "Investment Account",
    accountNumber: "3691470258",
    bankName: "Stanbic IBTC",
    accountType: "investment",
    balance: 500000.0,
    currency: "NGN",
    openingDate: "2023-01-10",
    status: "active",
    description: "Long-term investment account",
    branchCode: "STB008",
    swiftCode: "SBICNGLA",
    lastUpdated: "2023-05-05T10:40:00",
  },
  {
    id: "9",
    accountName: "Loan Repayment Account",
    accountNumber: "7531902468",
    bankName: "Ecobank",
    accountType: "checking",
    balance: 75000.0,
    currency: "NGN",
    openingDate: "2023-02-20",
    status: "active",
    description: "Account for loan repayments",
    branchCode: "ECO009",
    swiftCode: "ECOCNGLA",
    lastUpdated: "2023-05-04T14:15:00",
  },
  {
    id: "10",
    accountName: "Dormant Account",
    accountNumber: "1472583690",
    bankName: "Union Bank",
    accountType: "savings",
    balance: 5000.0,
    currency: "NGN",
    openingDate: "2022-12-01",
    status: "inactive",
    description: "Inactive account pending closure",
    branchCode: "UNB010",
    swiftCode: "UBNINGLA",
    lastUpdated: "2023-01-15T09:00:00",
  },
]

// Account types for filtering
const accountTypes = [
  { value: "checking", label: "Checking" },
  { value: "savings", label: "Savings" },
  { value: "investment", label: "Investment" },
]

// Status options for filtering
const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
]

export function AccountsListContent() {
  const [selectedAccount, setSelectedAccount] = useState<any>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [activeTab, setActiveTab] = useState("all")

  // Calculate summary statistics
  const totalBalance = mockAccounts.reduce((sum, account) => {
    if (account.currency === "NGN") {
      return sum + account.balance
    }
    // Convert USD to NGN (example exchange rate)
    return sum + account.balance * 1500
  }, 0)

  const totalAccounts = mockAccounts.length
  const activeAccounts = mockAccounts.filter((account) => account.status === "active").length
  const inactiveAccounts = totalAccounts - activeAccounts

  // Filter accounts based on active tab
  const filteredAccounts = mockAccounts.filter((account) => {
    if (activeTab === "all") return true
    if (activeTab === "checking") return account.accountType === "checking"
    if (activeTab === "savings") return account.accountType === "savings"
    if (activeTab === "investment") return account.accountType === "investment"
    return true
  })

  const handleAddAccount = () => {
  setSelectedAccount(null); 
  setIsEditMode(false);     
  setIsFormOpen(true); 
};


  const handleEditAccount = (id: string) => {
    const account = mockAccounts.find((a) => a.id === id)
    if (account) {
      setSelectedAccount(account)
      setIsEditMode(true)
      setIsFormOpen(true)
    }
  }

  const handleViewAccount = (id: string) => {
    const account = mockAccounts.find((a) => a.id === id)
    if (account) {
      setSelectedAccount(account)
      setIsDetailsOpen(true)
    }
  }

  const handleDeleteAccount = (id: string) => {
    console.log("Delete account:", id)
    // Implement delete logic here
  }

// Fetch updated account list
const fetchAccounts = async () => {
  try {
    const res = await axios.get('/api/accounts');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch accounts:', error);
    return [];
  }
};

// Submit form (create or update account)
const handleSubmitAccount = async (data: Record<string, any>) => {
  try {
    const payload = {
      accountName: data.accountName,
      accountNumber: data.accountNumber,
      bankName: data.bankName,
      accountType: data.accountType,
      currency: data.currency || 'NGN',
      balance: parseFloat(data.balance),
      openingDate: data.openingDate || new Date().toISOString(),
      status: data.status || 'active',
      branchCode: data.branchCode || '',
      swiftCode: data.swiftCode || '',
      description: data.description || '',
    };

    if (isEditMode && selectedAccount?.id) {
      await axios.put(`/api/accounts/${selectedAccount.id}`, payload);
      toast.success('Account updated successfully');
    } else {
      await axios.post('/api/accounts', payload);
      toast.success('Account created successfully');
    }

    // Close dialog & reset state
    setIsFormOpen(false);
    setIsEditMode(false);
    setSelectedAccount(null);

    const [accounts, setAccounts] = useState<any[]>([]);

    // Refresh account list
    const updatedAccounts = await fetchAccounts();
    setAccounts(updatedAccounts);

  } catch (error: any) {
    console.error('Account submission error:', error);
    toast.error(error.response?.data?.error || 'Failed to submit account');
  }
};


  const columns = [
  {
    key: "accountName",
    label: "Account Name",
    sortable: true,
  },
  {
    key: "accountNumber",
    label: "Account Number",
    sortable: true,
  },
  {
    key: "bankName",
    label: "Bank",
    sortable: true,
  },
  {
    key: "accountType",
    label: "Type",
    sortable: true,
    render: (value: string) => {
      const type = accountTypes.find((t) => t.value === value);
      return type ? type.label : value;
    },
  },
  {
    key: "balance",
    label: "Balance",
    sortable: true,
    render: (value: number, row: any) => {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: row.currency || "NGN",
        currencyDisplay: "symbol",
      }).format(value);
    },
  },
  {
    key: "status",
    label: "Status",
    sortable: true,
    render: (value: string) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === "active"
            ? "bg-green-100 text-green-800"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {value === "active" ? "Active" : "Inactive"}
      </span>
    ),
  },
  {
    key: "lastUpdated",
    label: "Last Updated",
    sortable: true,
    render: (value: string) => format(new Date(value), "MMM d, yyyy"),
  },
];

  const filterOptions = [
  {
    id: "accountType",
    label: "Account Type",
    type: "select" as const,
    options: accountTypes,
  },
  {
    id: "status",
    label: "Status",
    type: "select" as const,
    options: statusOptions,
  },
  {
    id: "balance",
    label: "Balance",
    type: "number-range" as const,
    options: [],
  },
];

  const formFields = [
  {
    name: "accountName",
    label: "Account Name",
    type: "text" as const,
    required: true,
    placeholder: "Enter account name",
    width: "full" as const,
  },
  {
    name: "accountNumber",
    label: "Account Number",
    type: "text" as const,
    required: true,
    placeholder: "Enter account number",
    width: "half" as const,
  },
  {
    name: "bankName",
    label: "Bank Name",
    type: "text" as const,
    required: true,
    placeholder: "Enter bank name",
    width: "half" as const,
  },
  {
    name: "accountType",
    label: "Account Type",
    type: "select" as const,
    required: true,
    options: accountTypes,
    width: "half" as const,
  },
  {
    name: "currency",
    label: "Currency",
    type: "select" as const,
    required: true,
    options: [
      { value: "NGN", label: "Nigerian Naira (NGN)" },
      { value: "USD", label: "US Dollar (USD)" },
    ],
    width: "half" as const,
  },
  {
    name: "balance",
    label: "Opening Balance",
    type: "currency" as const,
    required: true,
    placeholder: "0.00",
    width: "half" as const,
  },
  {
    name: "openingDate",
    label: "Opening Date",
    type: "date" as const,
    required: true,
    width: "half" as const,
  },
  {
    name: "status",
    label: "Status",
    type: "select" as const,
    required: true,
    options: statusOptions,
    width: "half" as const,
  },
  {
    name: "branchCode",
    label: "Branch Code",
    type: "text" as const,
    placeholder: "Enter branch code",
    width: "half" as const,
  },
  {
    name: "swiftCode",
    label: "SWIFT Code",
    type: "text" as const,
    placeholder: "Enter SWIFT code",
    width: "half" as const,
  },
  {
    name: "description",
    label: "Description",
    type: "textarea" as const,
    placeholder: "Enter account description",
    width: "full" as const,
  },
];

type Variant = 'default' | 'secondary' | 'destructive' | 'outline';

type FinanceDetailsField = {
  label: string;
  key: string;
  type: 'text' | 'currency' | 'date' | 'status' | 'reference';
  referencePrefix?: string;
  render?: (value: any) => string | JSX.Element;
  statusMap?: Record<
    string,
    {
      label: string;
      variant: Variant;
    }
  >;
  format?: string;
};

  const detailsFields: FinanceDetailsField[] = [
  {
    label: "Account Name",
    key: "accountName",
    type: "text",
  },
  {
    label: "Account Number",
    key: "accountNumber",
    type: "reference",
    referencePrefix: "ACC-",
  },
  {
    label: "Bank Name",
    key: "bankName",
    type: "text",
  },
  {
    label: "Account Type",
    key: "accountType",
    type: "text",
    render: (value: string) => {
      const type = accountTypes.find((t) => t.value === value);
      return type ? type.label : value;
    },
  },
  {
    label: "Balance",
    key: "balance",
    type: "currency",
  },
  {
    label: "Currency",
    key: "currency",
    type: "text",
  },
  {
    label: "Opening Date",
    key: "openingDate",
    type: "date",
  },
  {
    label: "Status",
    key: "status",
    type: "status",
    statusMap: {
      active: { label: "Active", variant: "default" },
      inactive: { label: "Inactive", variant: "secondary" },
    },
  },
  {
    label: "Branch Code",
    key: "branchCode",
    type: "text",
  },
  {
    label: "SWIFT Code",
    key: "swiftCode",
    type: "text",
  },
  {
    label: "Description",
    key: "description",
    type: "text",
  },
  {
    label: "Last Updated",
    key: "lastUpdated",
    type: "date",
    format: "PPpp",
  },
];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Accounts List</h1>
        <Button onClick={handleAddAccount} className="gap-1 bg-green-600 hover:bg-green-700">
          <Plus className="h-4 w-4" />
          Add New Account
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FinanceCard
          title="Total Balance"
          value={totalBalance}
          isCurrency={true}
          currencySymbol="₦"
          icon={<Wallet className="h-4 w-4 text-gray-500" />}
          description="Combined balance across all accounts"
          className="bg-white"
        />
        <FinanceCard
          title="Active Accounts"
          value={activeAccounts}
          icon={<CreditCard className="h-4 w-4 text-gray-500" />}
          description={`${activeAccounts} of ${totalAccounts} accounts`}
          className="bg-white"
        />
        <FinanceCard
          title="Banks"
          value={new Set(mockAccounts.map((a) => a.bankName)).size}
          icon={<Building className="h-4 w-4 text-gray-500" />}
          description="Number of banks used"
          className="bg-white"
        />
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">All Accounts</TabsTrigger>
          <TabsTrigger value="checking">Checking</TabsTrigger>
          <TabsTrigger value="savings">Savings</TabsTrigger>
          <TabsTrigger value="investment">Investment</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-0">
          <FinanceDataTable
            title="Accounts"
            columns={columns}
            data={filteredAccounts}
            filterOptions={filterOptions}
            onAdd={handleAddAccount}
            onEdit={handleEditAccount}
            onDelete={handleDeleteAccount}
            onView={handleViewAccount}
            currencySymbol="₦"
          />
        </TabsContent>
        <TabsContent value="checking" className="mt-0">
          <FinanceDataTable
            title="Checking Accounts"
            columns={columns}
            data={filteredAccounts}
            filterOptions={filterOptions}
            onAdd={handleAddAccount}
            onEdit={handleEditAccount}
            onDelete={handleDeleteAccount}
            onView={handleViewAccount}
            currencySymbol="₦"
          />
        </TabsContent>
        <TabsContent value="savings" className="mt-0">
          <FinanceDataTable
            title="Savings Accounts"
            columns={columns}
            data={filteredAccounts}
            filterOptions={filterOptions}
            onAdd={handleAddAccount}
            onEdit={handleEditAccount}
            onDelete={handleDeleteAccount}
            onView={handleViewAccount}
            currencySymbol="₦"
          />
        </TabsContent>
        <TabsContent value="investment" className="mt-0">
          <FinanceDataTable
            title="Investment Accounts"
            columns={columns}
            data={filteredAccounts}
            filterOptions={filterOptions}
            onAdd={handleAddAccount}
            onEdit={handleEditAccount}
            onDelete={handleDeleteAccount}
            onView={handleViewAccount}
            currencySymbol="₦"
          />
        </TabsContent>
      </Tabs>

      <FinanceFormDialog
        title={isEditMode ? "Edit Account" : "Add New Account"}
        fields={formFields}
        onSubmit={handleSubmitAccount}
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialValues={isEditMode ? selectedAccount : {}}
        currencySymbol="₦"
      />

      <FinanceDetailsDialog
        title="Account Details"
        data={selectedAccount || {}}
        fields={detailsFields}
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        actions={{
          edit: true,
          delete: true,
          print: true,
          copy: true,
        }}
        onEdit={() => {
          setIsDetailsOpen(false)
          setIsEditMode(true)
          setIsFormOpen(true)
        }}
        onDelete={() => {
          setIsDetailsOpen(false)
          if (selectedAccount) {
            handleDeleteAccount(selectedAccount.id)
          }
        }}
        onPrint={() => {
          window.print()
        }}
        onCopy={() => {
          if (selectedAccount) {
            navigator.clipboard.writeText(selectedAccount.accountNumber)
          }
        }}
        currencySymbol="₦"
      />
    </div>
  )
}
