import { ComingSoon } from "../../components/coming-soon"

export default function TrainingTypePage() {
  return (
    <ComingSoon
      featureName="Training Type"
      description="The Training Type module will allow administrators to define and manage different categories of training programs offered within the organization."
      features={[
        "Create and manage training categories (e.g., Technical, Soft Skills, Compliance)",
        "Define training requirements for different job roles",
        "Set up certification paths and requirements",
        "Configure training evaluation criteria",
        "Establish training prerequisites and learning paths",
      ]}
    />
  )
}
