import ComingSoon from "../components/coming-soon"

export default function SupportTicketsPage() {
  return (
    <ComingSoon
      title="Support Tickets"
      description="The support ticket system is currently under development. This feature will allow employees to submit support requests and administrators to track and resolve issues."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Ticket creation and submission</li>
          <li>Ticket categorization and prioritization</li>
          <li>Ticket assignment to support staff</li>
          <li>Status tracking and updates</li>
          <li>Communication thread for each ticket</li>
          <li>File attachment support</li>
          <li>SLA monitoring and alerts</li>
          <li>Knowledge base integration</li>
          <li>Support performance analytics</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
