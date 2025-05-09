import { ComingSoon } from "../components/coming-soon"

export default function TrainingPage() {
  return (
    <ComingSoon
      featureName="Training"
      description="The Training module will allow administrators to manage employee training programs, track progress, and generate training reports."
      features={[
        "Create and manage training programs",
        "Schedule training sessions and manage attendance",
        "Track employee training progress and certifications",
        "Generate training reports and analytics",
        "Manage training resources and materials",
      ]}
    />
  )
}
