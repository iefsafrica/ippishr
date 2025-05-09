import ComingSoon from "../components/coming-soon"

export default function ProjectManagementPage() {
  return (
    <ComingSoon
      title="Project Management"
      description="The project management module is currently under development. This feature will allow you to create, assign, and track projects across your organization."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Project creation and planning</li>
          <li>Task assignment and tracking</li>
          <li>Project timeline and milestone management</li>
          <li>Resource allocation</li>
          <li>Project budget tracking</li>
          <li>Team collaboration tools</li>
          <li>Project status reporting</li>
          <li>Gantt chart visualization</li>
          <li>Project completion analysis</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
