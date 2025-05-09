import { ComingSoon } from "@/app/admin/components/coming-soon"

export default function JobCandidatesPage() {
  return (
    <ComingSoon
      title="Job Candidates Management"
      description="This feature will allow you to track and manage candidates who have applied for positions."
      features={[
        "View all applicants for each job posting",
        "Filter and sort candidates by qualifications",
        "Track candidate status in the hiring pipeline",
        "Schedule interviews and assessments",
        "Rate and provide feedback on candidates",
      ]}
    />
  )
}
