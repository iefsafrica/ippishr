import { neon } from "@neondatabase/serverless"
import dotenv from "dotenv"

// Load environment variables
dotenv.config()

const sql = neon(process.env.DATABASE_URL!)

// FAQs data
const faqs = [
  // General Category
  {
    question: "What is IPPIS?",
    answer:
      "The Integrated Personnel and Payroll Information System (IPPIS) is a centralized database system designed to manage employee information and payroll processing for government employees. It ensures accurate record-keeping, efficient payroll management, and eliminates ghost workers from the system.",
    category: "general",
  },
  {
    question: "How do I get started with IPPIS?",
    answer:
      "To get started with IPPIS, you need to complete the registration process. Visit the registration page, verify your identity using your BVN or NIN, fill in your personal and employment information, upload required documents, and submit your application. After submission, your application will be reviewed by an administrator.",
    category: "general",
  },
  {
    question: "What are the benefits of using IPPIS?",
    answer:
      "IPPIS offers numerous benefits including: centralized employee data management, elimination of ghost workers, accurate and timely salary payments, streamlined payroll processing, improved financial planning and budgeting, enhanced data security, and simplified HR processes.",
    category: "general",
  },
  {
    question: "How long does the registration process take?",
    answer:
      "The registration process typically takes 15-30 minutes to complete if you have all required documents and information ready. After submission, the verification and approval process may take 3-5 business days depending on the volume of applications.",
    category: "general",
  },
  {
    question: "Is my data secure in the IPPIS system?",
    answer:
      "Yes, IPPIS employs industry-standard security measures to protect your data. This includes encryption of sensitive information, secure authentication protocols, regular security audits, and strict access controls. Your personal and financial information is treated with the highest level of confidentiality.",
    category: "general",
  },

  // Registration Category
  {
    question: "What documents do I need for registration?",
    answer:
      "For registration, you need: a valid government-issued ID (National ID, Driver's License, or International Passport), proof of address (utility bill not older than 3 months), recent passport photograph, letter of appointment, staff ID card, and bank verification number (BVN) or National Identification Number (NIN).",
    category: "registration",
  },
  {
    question: "Can I save my registration and continue later?",
    answer:
      "Yes, the registration system automatically saves your progress. If you need to pause your registration, simply close the browser and return later. When you log back in with the same credentials, you can continue from where you left off.",
    category: "registration",
  },
  {
    question: "What happens after I submit my registration?",
    answer:
      "After submission, your application enters a review process. An administrator will verify your information and documents. You'll receive email notifications about the status of your application. Once approved, you'll be fully enrolled in the IPPIS system and receive your IPPIS number.",
    category: "registration",
  },
  {
    question: "How can I check the status of my registration?",
    answer:
      "You can check your registration status by visiting the 'Track Application' page and entering your application reference number. The system will display the current status of your application, including any pending actions or additional information required.",
    category: "registration",
  },
  {
    question: "What if I made a mistake in my registration?",
    answer:
      "If your application hasn't been submitted yet, you can go back and edit the information. If you've already submitted your application but notice an error, contact the IPPIS support team immediately with your reference number and details of the correction needed.",
    category: "registration",
  },

  // Documents Category
  {
    question: "What file formats are accepted for document uploads?",
    answer:
      "The system accepts documents in PDF, JPG, and PNG formats. Each file should not exceed 2MB in size. For best results, scan documents at 300 DPI in color mode and ensure all text is clearly legible.",
    category: "documents",
  },
  {
    question: "How do I scan documents if I don't have a scanner?",
    answer:
      "If you don't have access to a scanner, you can use a smartphone with a document scanning app. Many free apps are available that can convert photos to PDF format. Alternatively, you can visit a business center that offers scanning services.",
    category: "documents",
  },
  {
    question: "What should I do if my document upload fails?",
    answer:
      "If your document upload fails, first check that the file meets the format and size requirements. Ensure you have a stable internet connection. Try compressing the file to reduce its size or converting it to another accepted format. If problems persist, try using a different browser or device.",
    category: "documents",
  },
  {
    question: "Can I update my documents after submission?",
    answer:
      "Once your application is submitted, you cannot directly update documents. If you need to update a document, contact the IPPIS support team with your reference number and explain which document needs updating. They will provide instructions on how to proceed.",
    category: "documents",
  },
  {
    question: "How long are my documents stored in the system?",
    answer:
      "Your documents are securely stored in the system for the duration of your employment plus a retention period as required by government regulations. The system maintains document version history, allowing administrators to view previous versions when necessary.",
    category: "documents",
  },

  // Technical Category
  {
    question: "What browsers are supported by the IPPIS system?",
    answer:
      "IPPIS supports modern web browsers including Google Chrome (version 70+), Mozilla Firefox (version 65+), Microsoft Edge (version 80+), and Safari (version 13+). For the best experience, we recommend using the latest version of Google Chrome or Mozilla Firefox.",
    category: "technical",
  },
  {
    question: "Can I use IPPIS on my mobile device?",
    answer:
      "Yes, IPPIS is designed with a responsive interface that works on smartphones and tablets. However, for complex tasks like initial registration, we recommend using a desktop or laptop computer for the best experience and ease of document uploading.",
    category: "technical",
  },
  {
    question: "What should I do if I encounter an error message?",
    answer:
      "If you encounter an error message, first try refreshing the page. If the error persists, clear your browser cache and cookies, then try again. Note the error message text and the action you were attempting. If the issue continues, contact support with these details.",
    category: "technical",
  },
  {
    question: "How do I reset my password?",
    answer:
      "To reset your password, click on the 'Forgot Password' link on the login page. Enter your registered email address, and you'll receive a password reset link. Follow the instructions in the email to create a new password. For security reasons, password reset links expire after 24 hours.",
    category: "technical",
  },
  {
    question: "Is IPPIS accessible for users with disabilities?",
    answer:
      "Yes, IPPIS is designed with accessibility in mind, following Web Content Accessibility Guidelines (WCAG). The system supports screen readers, keyboard navigation, and has appropriate color contrast. If you encounter accessibility issues, please contact our support team.",
    category: "technical",
  },

  // Account Category
  {
    question: "How do I update my personal information?",
    answer:
      "To update your personal information, log in to your IPPIS account, navigate to the 'Profile' section, and select 'Edit Personal Information.' Make the necessary changes and submit. Some critical information changes (like name changes) may require additional documentation and verification.",
    category: "account",
  },
  {
    question: "What should I do if I change banks or bank accounts?",
    answer:
      "If you change your bank or bank account, log in to your IPPIS account and navigate to the 'Banking Information' section. Update your bank details and provide the required verification. Changes to banking information typically take effect in the next payroll cycle.",
    category: "account",
  },
  {
    question: "How do I report a discrepancy in my payroll information?",
    answer:
      "To report a payroll discrepancy, log in to your account and use the 'Report Issue' feature under the 'Payroll' section. Provide detailed information about the discrepancy, including relevant dates and amounts. A payroll administrator will review your case and respond within 3-5 business days.",
    category: "account",
  },
  {
    question: "Can I have multiple IPPIS accounts?",
    answer:
      "No, each employee should have only one IPPIS account. The system is designed to prevent duplicate registrations using unique identifiers like BVN and NIN. If you believe you have multiple accounts, contact the IPPIS support team immediately to resolve the issue.",
    category: "account",
  },
  {
    question: "What happens to my IPPIS account if I change employers?",
    answer:
      "If you change employers within the government service, your IPPIS account will be transferred to your new employer. You should notify both your previous and new employer's HR departments to ensure a smooth transition. Your historical data will remain in the system.",
    category: "account",
  },
]

// User Guides data
const userGuides = [
  {
    title: "Complete Registration Guide",
    description: "Step-by-step instructions for completing your IPPIS registration process from start to finish.",
    file_path: "/guides/complete-registration-guide.pdf",
    file_size: "3.2 MB",
    file_type: "PDF",
    category: "registration",
  },
  {
    title: "Document Preparation Guidelines",
    description: "Learn how to prepare, scan, and upload your documents correctly for IPPIS verification.",
    file_path: "/guides/document-preparation-guidelines.pdf",
    file_size: "2.1 MB",
    file_type: "PDF",
    category: "documents",
  },
  {
    title: "Employee Self-Service Portal User Manual",
    description: "Comprehensive guide to using the employee self-service portal for managing your information.",
    file_path: "/guides/employee-self-service-manual.pdf",
    file_size: "4.5 MB",
    file_type: "PDF",
    category: "employee",
  },
  {
    title: "Administrator Dashboard Guide",
    description: "Detailed instructions for administrators on using the IPPIS dashboard and management features.",
    file_path: "/guides/admin-dashboard-guide.pdf",
    file_size: "5.8 MB",
    file_type: "PDF",
    category: "admin",
  },
  {
    title: "Payroll Processing Timeline",
    description: "Understanding the monthly payroll processing cycle and important dates.",
    file_path: "/guides/payroll-processing-timeline.pdf",
    file_size: "1.7 MB",
    file_type: "PDF",
    category: "general",
  },
  {
    title: "Mobile App User Guide",
    description: "Instructions for installing and using the IPPIS mobile application on iOS and Android devices.",
    file_path: "/guides/mobile-app-user-guide.pdf",
    file_size: "2.9 MB",
    file_type: "PDF",
    category: "technical",
  },
  {
    title: "Document Verification Process",
    description: "Overview of how documents are verified in the IPPIS system and what to expect during verification.",
    file_path: "/guides/document-verification-process.pdf",
    file_size: "1.5 MB",
    file_type: "PDF",
    category: "documents",
  },
  {
    title: "Troubleshooting Common Issues",
    description: "Solutions to frequently encountered technical problems and error messages.",
    file_path: "/guides/troubleshooting-guide.pdf",
    file_size: "2.3 MB",
    file_type: "PDF",
    category: "technical",
  },
  {
    title: "Data Security Best Practices",
    description: "Guidelines for maintaining the security of your IPPIS account and personal information.",
    file_path: "/guides/data-security-best-practices.pdf",
    file_size: "1.8 MB",
    file_type: "PDF",
    category: "general",
  },
  {
    title: "Employee Onboarding Checklist",
    description: "Checklist for new employees to ensure all required steps are completed for IPPIS enrollment.",
    file_path: "/guides/employee-onboarding-checklist.pdf",
    file_size: "1.2 MB",
    file_type: "PDF",
    category: "employee",
  },
  {
    title: "Batch Upload Guide for Administrators",
    description: "Instructions for administrators on how to perform batch uploads of employee data.",
    file_path: "/guides/batch-upload-guide.pdf",
    file_size: "3.4 MB",
    file_type: "PDF",
    category: "admin",
  },
  {
    title: "Report Generation Manual",
    description: "Comprehensive guide to generating and customizing reports in the IPPIS system.",
    file_path: "/guides/report-generation-manual.pdf",
    file_size: "4.1 MB",
    file_type: "PDF",
    category: "admin",
  },
  {
    title: "Employee Data Management Guide",
    description: "Best practices for managing employee data, including updates, transfers, and terminations.",
    file_path: "/guides/employee-data-management.pdf",
    file_size: "2.7 MB",
    file_type: "PDF",
    category: "admin",
  },
  {
    title: "System Backup and Recovery Procedures",
    description: "Technical documentation on system backup schedules and data recovery procedures.",
    file_path: "/guides/backup-recovery-procedures.pdf",
    file_size: "2.2 MB",
    file_type: "PDF",
    category: "admin",
  },
  {
    title: "Accessibility Features Guide",
    description: "Overview of accessibility features available in the IPPIS system for users with disabilities.",
    file_path: "/guides/accessibility-features.pdf",
    file_size: "1.6 MB",
    file_type: "PDF",
    category: "technical",
  },
]

async function populateHelpContent() {
  try {
    console.log("Starting to populate help content...")

    // Check if tables exist
    const tablesExist = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'faqs'
      ) AS faqs_exist,
      EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'user_guides'
      ) AS guides_exist;
    `

    if (!tablesExist[0].faqs_exist || !tablesExist[0].guides_exist) {
      console.error("Error: Help tables do not exist. Please run the setup-help-db script first.")
      return
    }

    // Clear existing data
    await sql`TRUNCATE faqs, user_guides CASCADE;`
    console.log("Cleared existing data from help tables.")

    // Insert FAQs
    for (const faq of faqs) {
      await sql`
        INSERT INTO faqs (question, answer, category, is_published)
        VALUES (${faq.question}, ${faq.answer}, ${faq.category}, true)
      `
    }
    console.log(`Inserted ${faqs.length} FAQs.`)

    // Insert User Guides
    for (const guide of userGuides) {
      await sql`
        INSERT INTO user_guides (title, description, file_path, file_size, file_type, category, is_published)
        VALUES (${guide.title}, ${guide.description}, ${guide.file_path}, ${guide.file_size}, ${guide.file_type}, ${guide.category}, true)
      `
    }
    console.log(`Inserted ${userGuides.length} User Guides.`)

    console.log("Help content population completed successfully!")
  } catch (error) {
    console.error("Error populating help content:", error)
  }
}

// Execute the function
populateHelpContent()
