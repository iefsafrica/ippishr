import { ComingSoon } from "@/app/admin/components/coming-soon"

export default function JobInterviewPage() {
  return (
    <ComingSoon
      title="Job Interview Management"
      description="This feature will allow you to schedule, track, and manage the interview process for candidates."
      features={[
        "Schedule interviews with candidates",
        "Assign interviewers and interview panels",
        "Create interview assessment forms",
        "Track interview results and feedback",
        "Generate interview reports",
      ]}
    />
  )
}
