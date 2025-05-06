import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AppraisalPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Employee Appraisals</h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">New Appraisal</button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appraisal Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-10">
            <h3 className="text-xl font-medium text-gray-500 mb-4">Coming Soon</h3>
            <p className="text-gray-400">
              The Employee Appraisal functionality is currently under development. Check back soon for updates.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
