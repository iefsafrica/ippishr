import { ComingSoon } from "../../components/coming-soon"

export default function TrainersPage() {
  return (
    <ComingSoon
      featureName="Trainers"
      description="The Trainers module will allow administrators to manage internal and external training facilitators, their expertise areas, and availability."
      features={[
        "Maintain a database of qualified trainers",
        "Track trainer specializations and expertise areas",
        "Manage trainer availability and scheduling",
        "Record trainer performance and feedback ratings",
        "Manage trainer compensation and contracts for external trainers",
      ]}
    />
  )
}
