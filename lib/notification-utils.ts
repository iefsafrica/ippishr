"use server"

import { pool } from "./db-connection"
import { sendEmail } from "./email-utils"

/**
 * Creates a notification
 */
export async function createNotification(
  userId: number,
  title: string,
  message: string,
  type: string,
  link?: string,
): Promise<number> {
  try {
    const result = await pool.query(
      `INSERT INTO notifications (user_id, title, message, type, link) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id`,
      [userId, title, message, type, link],
    )

    return result.rows[0].id
  } catch (error) {
    console.error("Failed to create notification:", error)
    throw new Error("Failed to create notification")
  }
}

/**
 * Marks a notification as read
 */
export async function markNotificationAsRead(notificationId: number): Promise<boolean> {
  try {
    await pool.query(
      `UPDATE notifications 
       SET read = TRUE, read_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [notificationId],
    )

    return true
  } catch (error) {
    console.error("Failed to mark notification as read:", error)
    return false
  }
}

/**
 * Gets unread notifications for a user
 */
export async function getUnreadNotifications(userId: number) {
  try {
    const result = await pool.query(
      `SELECT * FROM notifications 
       WHERE user_id = $1 AND read = FALSE 
       ORDER BY created_at DESC`,
      [userId],
    )

    return result.rows
  } catch (error) {
    console.error("Failed to get unread notifications:", error)
    throw new Error("Failed to get unread notifications")
  }
}

/**
 * Sends a notification via email
 */
export async function sendNotificationEmail(
  email: string,
  subject: string,
  message: string,
  link?: string,
): Promise<boolean> {
  try {
    let htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>${subject}</h2>
        <p>${message}</p>
    `

    if (link) {
      htmlContent += `
        <p>
          <a href="${link}" style="display: inline-block; background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">
            View Details
          </a>
        </p>
      `
    }

    htmlContent += `
        <p>Thank you,<br>IPPIS Team</p>
      </div>
    `

    return await sendEmail({
      to: email,
      subject,
      html: htmlContent,
    })
  } catch (error) {
    console.error("Failed to send notification email:", error)
    return false
  }
}
