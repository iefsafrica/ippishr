import ComingSoon from "../components/coming-soon"

export default function AssetsPage() {
  return (
    <ComingSoon
      title="Asset Management"
      description="The asset management module is currently under development. This feature will allow you to track and manage organizational assets and equipment."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Asset registration and categorization</li>
          <li>Asset assignment to employees</li>
          <li>Asset lifecycle tracking</li>
          <li>Maintenance scheduling and history</li>
          <li>Depreciation calculation</li>
          <li>Asset audit and inventory</li>
          <li>QR code/barcode integration</li>
          <li>Asset request and approval workflow</li>
          <li>Asset reports and analytics</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
