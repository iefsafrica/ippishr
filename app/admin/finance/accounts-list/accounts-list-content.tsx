"use client";

import React, { useState, useEffect } from "react";
import { FinanceDataTable } from "../components/finance-data-table";
import { FinanceFormDialog } from "../components/finance-form-dialog";
import { FinanceDetailsDialog } from "../components/finance-details-dialog";
import { FinanceCard } from "../components/finance-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, CreditCard, Building, Plus } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";




// Account Types
const accountTypes = [
  { value: "checking", label: "Checking" },
  { value: "savings", label: "Savings" },
  { value: "investment", label: "Investment" },
];

// Status Options
const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export type FinanceField = {
  key?: string;
  name: string;
  label: string;
  type: "text" | "number" | "currency" | "select" | "date" | "textarea";
  required?: boolean;
  defaultValue?: any;
  options?: { value: string; label: string }[];
};


// Shared form fields

const accountFields: FinanceField[] = [
  { name: "accountName", label: "Account Name", type: "text", required: true },
  { name: "accountNumber", label: "Account Number", type: "text", required: true },
  { name: "bankName", label: "Bank Name", type: "text", required: true },
  { name: "accountType", label: "Account Type", type: "select", options: accountTypes, required: true },
  { name: "currency", label: "Currency", type: "text", defaultValue: "NGN", required: true },
  { name: "balance", label: "Balance", type: "number", required: true },
  { name: "openingDate", label: "Opening Date", type: "date" },
  { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
  { name: "branchCode", label: "Branch Code", type: "text" },
  { name: "swiftCode", label: "Swift Code", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
];


export function AccountsListContent() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const fetchAccounts = async () => {
    try {
      const res = await axios.get("/api/accounts");
      setAccounts(res.data);
    } catch (error) {
      console.error("Failed to fetch accounts:", error);
      setAccounts([]);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const totalBalance = accounts.reduce((sum, account) => {
    return sum + (account.currency === "NGN" ? account.balance : account.balance * 1500);
  }, 0);

  const totalAccounts = accounts.length;
  const activeAccounts = accounts.filter((a) => a.status === "active").length;

  const filteredAccounts = [...accounts]
    .filter((account) => activeTab === "all" || account.accountType === activeTab)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const handleAddAccount = () => {
    setSelectedAccount(null);
    setIsEditMode(false);
    setIsFormOpen(true);
  };

  const handleEditAccount = (id: string) => {
    const account = accounts.find((a) => a.id === id);
    if (account) {
      setSelectedAccount(account);
      setIsEditMode(true);
      setIsFormOpen(true);
    }
  };

  const handleViewAccount = (id: string) => {
    const account = accounts.find((a) => a.id === id);
    if (account) {
      setSelectedAccount(account);
      setIsDetailsOpen(true);
    }
  };

  const handleDeleteAccount = (id: string) => {
    console.log("Delete account:", id);
    // TODO: Implement delete logic
  };

  const handleSubmitAccount = async (data: Record<string, any>) => {
    try {
      const payload = {
        accountName: data.accountName,
        accountNumber: data.accountNumber,
        bankName: data.bankName,
        accountType: data.accountType,
        currency: data.currency || "NGN",
        balance: parseFloat(data.balance),
        openingDate: data.openingDate || new Date().toISOString(),
        status: data.status || "active",
        branchCode: data.branchCode || "",
        swiftCode: data.swiftCode || "",
        description: data.description || "",
      };

      if (isEditMode && selectedAccount?.id) {
        await axios.put(`/api/accounts/${selectedAccount.id}`, payload);
        toast.success("Account updated successfully");
      } else {
        await axios.post("/api/accounts", payload);
        toast.success("Account created successfully");
      }

      setIsFormOpen(false);
      setIsEditMode(false);
      setSelectedAccount(null);
      await fetchAccounts();
    } catch (error: any) {
      console.error("Account submission error:", error);
      toast.error(error.response?.data?.error || "Failed to submit account");
    }
  };
const detailsFields = accountFields.map((field) => ({
    key: field.name, 
    label: field.label,
    type: field.type,
  }));
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Accounts List</h1>
        <Button onClick={handleAddAccount} className="bg-green-600 hover:bg-green-700">
          <Plus className="h-4 w-4 mr-2" /> Add New Account
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FinanceCard title="Total Balance" value={totalBalance} isCurrency currencySymbol="₦" icon={<Wallet />} description="Combined balance across all accounts" />
        <FinanceCard title="Active Accounts" value={activeAccounts} icon={<CreditCard />} description={`${activeAccounts} of ${totalAccounts} accounts`} />
        <FinanceCard title="Banks" value={new Set(accounts.map((a) => a.bankName)).size} icon={<Building />} description="Number of banks used" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">All Accounts</TabsTrigger>
          <TabsTrigger value="checking">Checking</TabsTrigger>
          <TabsTrigger value="savings">Savings</TabsTrigger>
          <TabsTrigger value="investment">Investment</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <FinanceDataTable
            title="Accounts"
            data={filteredAccounts}
            filterOptions={[]}
            columns={[]}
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
        fields={accountFields}
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialValues={isEditMode ? selectedAccount : {}}
        onSubmit={handleSubmitAccount}
        currencySymbol="₦"
      />


      <FinanceDetailsDialog
  title="Account Details"
  data={selectedAccount || {}}
  fields={detailsFields}
  isOpen={isDetailsOpen}
  onOpenChange={setIsDetailsOpen}
  onEdit={() => {
    setIsDetailsOpen(false);
    setIsEditMode(true);
    setIsFormOpen(true);
  }}
  onDelete={() => {
    setIsDetailsOpen(false);
    if (selectedAccount) handleDeleteAccount(selectedAccount.id);
  }}
  onPrint={() => window.print()}
  onCopy={() => selectedAccount && navigator.clipboard.writeText(selectedAccount.accountNumber)}
  actions={{ edit: true, delete: true, print: true, copy: true }}
  currencySymbol="₦"
/>

    </div>
  );
}
