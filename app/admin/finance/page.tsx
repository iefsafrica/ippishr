import ComingSoon from "../components/coming-soon"

export default function FinancePage() {
  return (
    <ComingSoon
      title="Finance Management"
      description="The finance management module is currently under development. This feature will allow you to track expenses, manage budgets, and generate financial reports."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Expense tracking and management</li>
          <li>Budget planning and allocation</li>
          <li>Invoice generation and processing</li>
          <li>Financial reporting and analytics</li>
          <li>Department-wise budget tracking</li>
          <li>Approval workflows for expenses</li>
          <li>Financial year management</li>
          <li>Audit trail for financial transactions</li>
          <li>Integration with payroll and procurement</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
