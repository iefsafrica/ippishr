import { ReportLayout } from "../components/report-layout"
import { DateFilter } from "../components/date-filter"

export default function TrainingReportPage() {
  return (
    <ReportLayout title="Training Report" description="Track training completion and effectiveness across departments">
      <DateFilter />

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 border border-green-100 rounded-lg p-4">
            <h3 className="text-lg font-medium text-green-700">Completed</h3>
            <p className="text-3xl font-bold mt-2">76%</p>
            <p className="text-sm text-green-600 mt-1">+5.3% from last quarter</p>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
            <h3 className="text-lg font-medium text-amber-700">In Progress</h3>
            <p className="text-3xl font-bold mt-2">18%</p>
            <p className="text-sm text-amber-600 mt-1">-2.1% from last quarter</p>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
            <h3 className="text-lg font-medium text-blue-700">Not Started</h3>
            <p className="text-3xl font-bold mt-2">6%</p>
            <p className="text-sm text-blue-600 mt-1">-3.2% from last quarter</p>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="text-lg font-medium mb-4">Training Completion by Department</h3>
          <div className="h-[300px] bg-gray-100 rounded-md flex items-center justify-center">
            <p className="text-gray-500">Chart visualization will appear here</p>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="text-lg font-medium mb-4">Training Effectiveness</h3>
          <div className="h-[300px] bg-gray-100 rounded-md flex items-center justify-center">
            <p className="text-gray-500">Chart visualization will appear here</p>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <h3 className="text-lg font-medium p-4 border-b">Training Programs</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Program Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Department</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Duration</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Participants</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Completion Rate</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Avg. Score</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">Leadership Development</td>
                      <td className="px-4 py-3 text-sm">All</td>
                      <td className="px-4 py-3 text-sm">4 weeks</td>
                      <td className="px-4 py-3 text-sm">42</td>
                      <td className="px-4 py-3 text-sm">85%</td>
                      <td className="px-4 py-3 text-sm">78/100</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ReportLayout>
  )
}
