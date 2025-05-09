import type { Metadata } from "next"
import { PermissionsContent } from "./permissions-content"

export const metadata: Metadata = {
  title: "Permissions Management | IPPIS Admin",
  description: "Manage roles and permissions for IPPIS modules",
}

export default function PermissionsPage() {
  return <PermissionsContent />
}
