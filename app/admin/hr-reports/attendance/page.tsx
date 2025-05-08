import { ReportLayout } from "../components/report-layout"
import { DateFilter } from "../components/date-filter"

export default function AttendanceReportPage() {
  return (
    <ReportLayout title="Attendance Report" description="View and analyze employee attendance patterns and trends">
      <DateFilter />

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
            <h3 className="text-lg font-medium text-blue-700">Present</h3>
            <p className="text-3xl font-bold mt-2">87%</p>
            <p className="text-sm text-blue-600 mt-1">+2.5% from last month</p>
          </div>

          <div className="bg-red-50 border border-red-100 rounded-lg p-4">
            <h3 className="text-lg font-medium text-red-700">Absent</h3>
            <p className="text-3xl font-bold mt-2">8%</p>
            <p className="text-sm text-red-600 mt-1">-1.2% from last month</p>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
            <h3 className="text-lg font-medium text-amber-700">Late</h3>
            <p className="text-3xl font-bold mt-2">5%</p>
            <p className="text-sm text-amber-600 mt-1">-0.8% from last month</p>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="text-lg font-medium mb-4">Monthly Attendance Trend</h3>
          <div className="h-[300px] bg-gray-100 rounded-md flex items-center justify-center">
            <p className="text-gray-500">Chart visualization will appear here</p>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="text-lg font-medium mb-4">Department-wise Attendance</h3>
          <div className="h-[300px] bg-gray-100 rounded-md flex items-center justify-center">
            <p className="text-gray-500">Chart visualization will appear here</p>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <h3 className="text-lg font-medium p-4 border-b">Detailed Attendance Records</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Employee</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Department</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Clock In</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Clock Out</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">John Doe</td>
                      <td className="px-4 py-3 text-sm">IT</td>
                      <td className="px-4 py-3 text-sm">2023-05-15</td>
                      <td className="px-4 py-3 text-sm">08:02 AM</td>
                      <td className="px-4 py-3 text-sm">05:05 PM</td>
                      <td className="px-4 py-3 text-sm">
                        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Present</span>
                      </td>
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
