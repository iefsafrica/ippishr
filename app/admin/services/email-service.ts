// This file re-exports the appropriate email service based on the environment
import { emailService as realEmailService } from "./email-notification-service"
import { dummyEmailService } from "./dummy-email-service"

// Determine which email service to use based on environment
// In development or when email credentials are missing, use the dummy service
const isDevelopment = process.env.NODE_ENV === "development"
const hasEmailCredentials = !!process.env.EMAIL_USER && !!process.env.EMAIL_PASS

// Export the appropriate service
export const EmailService = isDevelopment || !hasEmailCredentials ? dummyEmailService : realEmailService

// Also export the real service for direct access if needed
export const RealEmailService = realEmailService
