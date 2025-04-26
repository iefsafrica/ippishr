import fs from "fs"
import path from "path"
import { PDFDocument, StandardFonts, rgb } from "pdf-lib"

// Define the guides directory
const guidesDir = path.join(process.cwd(), "public", "guides")

// Ensure the guides directory exists
if (!fs.existsSync(guidesDir)) {
  fs.mkdirSync(guidesDir, { recursive: true })
  console.log(`Created directory: ${guidesDir}`)
}

// Guide content data
const guides = [
  {
    filename: "complete-registration-guide.pdf",
    title: "Complete Registration Guide",
    sections: [
      { heading: "Introduction", content: "This guide will walk you through the complete IPPIS registration process." },
      { heading: "Step 1: Identity Verification", content: "Verify your identity using BVN or NIN." },
      { heading: "Step 2: Personal Information", content: "Fill in your personal details accurately." },
      { heading: "Step 3: Employment Information", content: "Provide your current employment details." },
      { heading: "Step 4: Document Upload", content: "Upload all required documents in the specified format." },
      { heading: "Step 5: Review and Submit", content: "Review all information and submit your application." },
      { heading: "What Happens Next", content: "Your application will be reviewed by an administrator." },
    ],
  },
  {
    filename: "document-preparation-guidelines.pdf",
    title: "Document Preparation Guidelines",
    sections: [
      { heading: "Introduction", content: "Learn how to prepare your documents for IPPIS verification." },
      { heading: "Document Requirements", content: "All documents should be clear, legible, and complete." },
      { heading: "Scanning Tips", content: "Use 300 DPI resolution and scan in color for best results." },
      { heading: "File Formats", content: "Accepted formats include PDF, JPG, and PNG with a maximum size of 2MB." },
      { heading: "Common Issues", content: "Avoid blurry images, cropped documents, or excessive file sizes." },
      { heading: "Using Mobile Devices", content: "Recommendations for document scanning apps on smartphones." },
    ],
  },
  {
    filename: "employee-self-service-manual.pdf",
    title: "Employee Self-Service Portal User Manual",
    sections: [
      { heading: "Introduction", content: "Overview of the employee self-service portal features." },
      { heading: "Accessing the Portal", content: "How to log in and navigate the portal interface." },
      { heading: "Viewing Personal Information", content: "Access and review your personal details." },
      { heading: "Updating Contact Information", content: "Steps to update your contact information." },
      { heading: "Viewing Payslips", content: "How to access and download your monthly payslips." },
      { heading: "Leave Management", content: "Requesting and tracking leave applications." },
      { heading: "Document Repository", content: "Accessing your uploaded documents and adding new ones." },
    ],
  },
  // Add more guides as needed
]

// Function to create a mock PDF guide
async function createGuide(guide) {
  try {
    const pdfDoc = await PDFDocument.create()
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const timesBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

    // Add a cover page
    const coverPage = pdfDoc.addPage([595.28, 841.89]) // A4 size

    // Title
    coverPage.drawText(guide.title, {
      x: 50,
      y: 750,
      size: 24,
      font: timesBoldFont,
      color: rgb(0, 0, 0.8),
    })

    // IPPIS logo placeholder
    coverPage.drawText("IPPIS", {
      x: 50,
      y: 650,
      size: 36,
      font: timesBoldFont,
      color: rgb(0.2, 0.4, 0.6),
    })

    // Date
    const currentDate = new Date().toLocaleDateString()
    coverPage.drawText(`Generated: ${currentDate}`, {
      x: 50,
      y: 100,
      size: 12,
      font: timesRomanFont,
    })

    // Add content pages
    let currentPage = pdfDoc.addPage([595.28, 841.89])
    let yPosition = 800

    // Table of contents
    currentPage.drawText("Table of Contents", {
      x: 50,
      y: yPosition,
      size: 16,
      font: timesBoldFont,
    })

    yPosition -= 30

    guide.sections.forEach((section, index) => {
      currentPage.drawText(`${index + 1}. ${section.heading}`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: timesRomanFont,
      })
      yPosition -= 20

      if (yPosition < 100) {
        currentPage = pdfDoc.addPage([595.28, 841.89])
        yPosition = 800
      }
    })

    // Content pages
    guide.sections.forEach((section) => {
      if (yPosition < 200) {
        currentPage = pdfDoc.addPage([595.28, 841.89])
        yPosition = 800
      }

      // Section heading
      currentPage.drawText(section.heading, {
        x: 50,
        y: yPosition,
        size: 16,
        font: timesBoldFont,
      })

      yPosition -= 30

      // Section content
      const contentLines = getTextLines(section.content, 80)
      contentLines.forEach((line) => {
        currentPage.drawText(line, {
          x: 50,
          y: yPosition,
          size: 12,
          font: timesRomanFont,
        })
        yPosition -= 20

        if (yPosition < 100) {
          currentPage = pdfDoc.addPage([595.28, 841.89])
          yPosition = 800
        }
      })

      yPosition -= 20
    })

    // Add footer to all pages
    const pageCount = pdfDoc.getPageCount()
    for (let i = 0; i < pageCount; i++) {
      const page = pdfDoc.getPage(i)
      page.drawText(`IPPIS Documentation - Page ${i + 1} of ${pageCount}`, {
        x: 50,
        y: 30,
        size: 10,
        font: timesRomanFont,
        color: rgb(0.5, 0.5, 0.5),
      })
    }

    // Save the PDF
    const pdfBytes = await pdfDoc.save()
    const filePath = path.join(guidesDir, guide.filename)
    fs.writeFileSync(filePath, pdfBytes)
    console.log(`Created guide: ${filePath}`)
  } catch (error) {
    console.error(`Error creating guide ${guide.filename}:`, error)
  }
}

// Helper function to split text into lines
function getTextLines(text, maxCharsPerLine) {
  const words = text.split(" ")
  const lines = []
  let currentLine = ""

  words.forEach((word) => {
    if ((currentLine + word).length > maxCharsPerLine) {
      lines.push(currentLine.trim())
      currentLine = word + " "
    } else {
      currentLine += word + " "
    }
  })

  if (currentLine.trim()) {
    lines.push(currentLine.trim())
  }

  return lines
}

// Generate all guides
async function generateAllGuides() {
  console.log("Starting guide generation...")

  for (const guide of guides) {
    await createGuide(guide)
  }

  console.log("Guide generation complete!")
}

// Execute the function
generateAllGuides()
