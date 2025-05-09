import ComingSoon from "../components/coming-soon"

export default function TrainingPage() {
  return (
    <ComingSoon
      title="Training Management"
      description="The training management module is currently under development. This feature will allow you to create, manage, and track employee training programs."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Training program creation and management</li>
          <li>Training session scheduling</li>
          <li>Trainer assignment and management</li>
          <li>Employee training enrollment and tracking</li>
          <li>Training completion certificates</li>
          <li>Training effectiveness assessments</li>
          <li>Training budget management</li>
          <li>Training reports and analytics</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
