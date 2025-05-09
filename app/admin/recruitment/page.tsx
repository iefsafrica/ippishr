import ComingSoon from "../components/coming-soon"

export default function RecruitmentPage() {
  return (
    <ComingSoon
      title="Recruitment Management"
      description="The recruitment management module is currently under development. This feature will allow you to manage job openings, applications, and the hiring process."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Job requisition creation and approval</li>
          <li>Job posting and career portal</li>
          <li>Applicant tracking system</li>
          <li>Resume parsing and screening</li>
          <li>Interview scheduling and feedback</li>
          <li>Candidate assessment tools</li>
          <li>Offer letter generation</li>
          <li>Onboarding workflow integration</li>
          <li>Recruitment analytics and reporting</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
