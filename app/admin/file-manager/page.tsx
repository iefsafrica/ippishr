import ComingSoon from "../components/coming-soon"

export default function FileManagerPage() {
  return (
    <ComingSoon
      title="File Manager"
      description="The file manager module is currently under development. This feature will allow you to store, organize, and share documents within the organization."
    >
      <div className="mt-4 space-y-4">
        <h3 className="font-medium text-amber-800">This module will include:</h3>
        <ul className="list-disc pl-5 space-y-2 text-amber-700">
          <li>Document upload and storage</li>
          <li>Folder organization and management</li>
          <li>File sharing and access control</li>
          <li>Document versioning</li>
          <li>File search and filtering</li>
          <li>Document preview</li>
          <li>File metadata management</li>
          <li>Integration with other modules</li>
          <li>Audit trail for document access</li>
        </ul>
      </div>
    </ComingSoon>
  )
}
