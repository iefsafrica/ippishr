// This service handles sending email notifications to employees
import nodemailer from "nodemailer"

interface EmailNotificationOptions {
  to: string
  subject: string
  body: string
  attachments?: Array<{
    filename: string
    content: string | Buffer
    contentType?: string
  }>
}

interface EmailNotificationResult {
  success: boolean
  messageId?: string
  error?: string
}

export class EmailService {
  private initialized = false
  private transporter: nodemailer.Transporter | null = null

  constructor() {
    this.initialize()
  }

  /**
   * Initialize the email service
   */
  public initialize(): void {
    if (this.initialized) {
      return // Already initialized
    }

    try {
      this.transporter = nodemailer.createTransport({
        service: "gmail", // or your email service
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      })

      console.log("Email service initialized")
      this.initialized = true
    } catch (error) {
      console.error("Failed to initialize email service:", error)
    }
  }

  /**
   * Send an email notification
   */
  public async sendEmail(options: EmailNotificationOptions): Promise<EmailNotificationResult> {
    if (!this.initialized || !this.transporter) {
      this.initialize()
      if (!this.transporter) {
        return {
          success: false,
          error: "Email service not initialized",
        }
      }
    }

    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: options.to,
        subject: options.subject,
        html: options.body,
        attachments: options.attachments,
      }

      const info = await this.transporter.sendMail(mailOptions)

      console.log(`Email sent to ${options.to}:`, info.messageId)

      return {
        success: true,
        messageId: info.messageId,
      }
    } catch (error) {
      console.error("Error sending email:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }
    }
  }

  /**
   * Send an approval notification to an employee
   */
  public async sendApprovalNotification(
    employeeEmail: string,
    employeeName: string,
    approvalType: string,
    comments: string,
    updateLink: string,
  ): Promise<EmailNotificationResult> {
    const subject = `Your ${approvalType} has been approved`
    const body = `
      Dear ${employeeName},
      
      We're pleased to inform you that your ${approvalType} has been approved.
      
      Reviewer comments: ${comments}
      
      You can view the details and make updates if needed by clicking the link below:
      ${updateLink}
      
      Thank you,
      IPPIS Administration Team
    `

    return this.sendEmail({
      to: employeeEmail,
      subject,
      body,
    })
  }

  /**
   * Send a rejection notification to an employee
   */
  public async sendRejectionNotification(
    employeeEmail: string,
    employeeName: string,
    rejectionType: string,
    comments: string,
    updateLink: string,
  ): Promise<EmailNotificationResult> {
    const subject = `Action Required: Your ${rejectionType} needs attention`
    const body = `
      Dear ${employeeName},
      
      Your ${rejectionType} requires some changes before it can be approved.
      
      Reviewer comments: ${comments}
      
      Please make the necessary updates by clicking the link below:
      ${updateLink}
      
      If you have any questions, please contact the IPPIS support team.
      
      Thank you,
      IPPIS Administration Team
    `

    return this.sendEmail({
      to: employeeEmail,
      subject,
      body,
    })
  }

  /**
   * Send a document expiration reminder
   */
  public async sendDocumentExpirationReminder(
    employeeEmail: string,
    employeeName: string,
    documentName: string,
    expirationDate: Date,
    updateLink: string,
  ): Promise<EmailNotificationResult> {
    const subject = `Reminder: Your ${documentName} is expiring soon`
    const body = `
      Dear ${employeeName},
      
      This is a reminder that your ${documentName} will expire on ${expirationDate.toLocaleDateString()}.
      
      Please update your document by clicking the link below:
      ${updateLink}
      
      Thank you,
      IPPIS Administration Team
    `

    return this.sendEmail({
      to: employeeEmail,
      subject,
      body,
    })
  }
}

// Export a new instance of the service
export const emailService = new EmailService()
