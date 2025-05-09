"use server"

import nodemailer from "nodemailer"
import type { EmailOptions } from "@/types/email"

/**
 * Creates an email transporter using the environment variables
 */
export async function createEmailTransporter() {
  const host = process.env.EMAIL_SERVER
  const port = Number.parseInt(process.env.EMAIL_PORT || "587", 10)
  const user = process.env.EMAIL_USER
  const pass = process.env.EMAIL_PASS

  if (!host || !user || !pass) {
    console.error("Email configuration is incomplete. Check environment variables.")
    throw new Error("Email configuration is incomplete")
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  })
}

/**
 * Sends an email using the configured transporter
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const transporter = await createEmailTransporter()

    const from = process.env.EMAIL_FROM || "noreply@example.com"
    const replyTo = process.env.EMAIL_REPLY_TO || from

    const mailOptions = {
      from,
      replyTo,
      ...options,
    }

    const info = await transporter.sendMail(mailOptions)
    console.log("Email sent:", info.messageId)
    return true
  } catch (error) {
    console.error("Failed to send email:", error)
    return false
  }
}
