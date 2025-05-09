import ComingSoon from "../components/coming-soon"

export default function EventsMeetingsPage() {
  return (
    <ComingSoon
      title="Events & Meetings"
      description="The events and meetings module is currently under development. This feature will allow you to schedule, manage, and track organizational events and meetings."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Event planning and scheduling</li>
          <li>Meeting room booking</li>
          <li>Participant invitation and RSVP tracking</li>
          <li>Event budget management</li>
          <li>Meeting agenda creation</li>
          <li>Meeting minutes recording</li>
          <li>Event calendar integration</li>
          <li>Notification and reminder system</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
