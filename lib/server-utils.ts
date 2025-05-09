// Utility to check if code is running on server or client
export const isServer = typeof window === "undefined"

// Use this function to ensure server-only code isn't executed on the client
export function ensureServer() {
  if (!isServer) {
    throw new Error("This function can only be called on the server")
  }
}
