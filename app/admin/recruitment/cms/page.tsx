import { ComingSoon } from "@/app/admin/components/coming-soon"

export default function RecruitmentCMSPage() {
  return (
    <ComingSoon
      title="Recruitment Content Management System"
      description="This feature will allow you to manage content related to recruitment, such as job descriptions, application forms, and career pages."
      features={[
        "Create and manage job description templates",
        "Customize application forms",
        "Design career page content",
        "Manage recruitment email templates",
        "Create and publish recruitment announcements",
      ]}
    />
  )
}
