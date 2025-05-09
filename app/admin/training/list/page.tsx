import { ComingSoon } from "../../components/coming-soon"

export default function TrainingListPage() {
  return (
    <ComingSoon
      featureName="Training List"
      description="The Training List module will allow administrators to view and manage all training programs, including details about participants, schedules, and completion status."
      features={[
        "View all scheduled and completed training programs",
        "Filter training programs by department, date, or type",
        "Track employee participation and completion rates",
        "Generate training completion certificates",
        "Schedule new training sessions",
      ]}
    />
  )
}
