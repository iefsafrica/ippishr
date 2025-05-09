import ComingSoon from "../components/coming-soon"

export default function PayrollPage() {
  return (
    <ComingSoon
      title="Payroll Management"
      description="The payroll management module is currently under development. This feature will allow you to process employee salaries, manage deductions, and generate payslips."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Salary structure management</li>
          <li>Automated payroll processing</li>
          <li>Tax calculation and deductions</li>
          <li>Allowance and bonus management</li>
          <li>Payslip generation and distribution</li>
          <li>Salary advance and loan management</li>
          <li>Payroll reporting and analytics</li>
          <li>Bank transfer integration</li>
          <li>Compliance with Nigerian tax regulations</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
