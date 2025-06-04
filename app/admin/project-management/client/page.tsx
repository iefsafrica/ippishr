import ClientContent from "./client-content"
import ClientInitializer from "../admin/client-initializer"

export const metadata = {
  title: "Client Management | IPPIS Admin",
  description: "Manage all clients in the system",
}

export default function ClientPage() {
   <ClientInitializer />
  return <ClientContent />
}
