import { ComingSoon } from "@/app/admin/components/coming-soon"

export default function JobPostPage() {
  return (
    <ComingSoon
      title="Job Post Management"
      description="This feature will allow you to create, edit, and manage job postings across various platforms."
      features={[
        "Create and publish job postings",
        "Set application deadlines",
        "Define job requirements and qualifications",
        "Manage job posting visibility and status",
        "Track application statistics",
      ]}
    />
  )
}
