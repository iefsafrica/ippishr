// Browser-compatible email utilities stub
// This file is used as a replacement for email-utils.ts in the browser environment

// Stub for createEmailTransporter
export async function createEmailTransporter() {
  console.warn("Email transporter cannot be created in browser environment")
  return null
}

// Stub for sendEmail
export async function sendEmail(to: string, subject: string, html: string) {
  console.warn("Emails cannot be sent from browser environment")
  return false
}
