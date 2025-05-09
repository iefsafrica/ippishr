"use server"

/**
 * Checks if the code is running on the server
 */
export async function isServer(): Promise<boolean> {
  return typeof window === "undefined"
}

/**
 * Gets the base URL for the application
 */
export async function getBaseUrl(): Promise<string> {
  return process.env.NEXT_PUBLIC_BASE_URL || ""
}

/**
 * Gets the API base URL
 */
export async function getApiBaseUrl(): Promise<string> {
  return process.env.API_BASE_URL || ""
}

/**
 * Formats a date for display
 */
export async function formatDate(date: Date | string): Promise<string> {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

/**
 * Formats a date and time for display
 */
export async function formatDateTime(date: Date | string): Promise<string> {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}
