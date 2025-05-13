import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

export async function setupEmployeesDatabase() {
  try {
    console.log("Setting up employees database...")
    const sql = neon(process.env.DATABASE_URL!)

    // Read the SQL file
    const schemaPath = path.join(process.cwd(), "database", "employees-schema.sql")
    const schema = fs.readFileSync(schemaPath, "utf8")

    // Execute the SQL
    await sql.query(schema)

    console.log("Employees database setup complete.")

    // Check if we need to seed sample data
    const shouldSeed = process.env.SEED_SAMPLE_DATA === "true"
    if (shouldSeed) {
      await seedSampleData(sql)
    }

    return { success: true }
  } catch (error) {
    console.error("Error setting up employees database:", error)
    return { success: false, error: error instanceof Error ? error.message : String(error) }
  }
}

async function seedSampleData(sql: any) {
  console.log("Seeding sample employee data...")

  // Check if we already have data
  const existingEmployees = await sql`SELECT COUNT(*) FROM employees`
  if (existingEmployees[0].count > 0) {
    console.log("Sample data already exists. Skipping seed.")
    return
  }

  // Sample departments
  const departments = ["Finance", "HR", "IT", "Operations", "Legal", "Marketing", "Sales", "Research"]

  // Sample positions for each department
  const positions: Record<string, string[]> = {
    Finance: ["Accountant", "Financial Analyst", "Payroll Specialist", "Finance Manager"],
    HR: ["HR Specialist", "Recruiter", "HR Manager", "Training Coordinator"],
    IT: ["Software Developer", "System Administrator", "IT Support", "IT Manager", "Database Administrator"],
    Operations: ["Operations Manager", "Business Analyst", "Project Coordinator", "Quality Assurance"],
    Legal: ["Legal Counsel", "Paralegal", "Compliance Officer", "Legal Secretary"],
    Marketing: ["Marketing Specialist", "Content Writer", "SEO Specialist", "Marketing Manager"],
    Sales: ["Sales Representative", "Account Manager", "Sales Manager", "Business Development"],
    Research: ["Research Scientist", "Research Assistant", "Lab Technician", "Research Director"],
  }

  // Generate 50 sample employees
  for (let i = 1; i <= 50; i++) {
    const department = departments[Math.floor(Math.random() * departments.length)]
    const departmentPositions = positions[department]
    const position = departmentPositions[Math.floor(Math.random() * departmentPositions.length)]

    const employeeId = `EMP${String(10000 + i).padStart(5, "0")}`
    const firstName = ["John", "Jane", "Michael", "Sarah", "David", "Lisa", "Robert", "Emily", "Daniel", "Olivia"][
      Math.floor(Math.random() * 10)
    ]
    const lastName = [
      "Smith",
      "Johnson",
      "Williams",
      "Brown",
      "Jones",
      "Miller",
      "Davis",
      "Garcia",
      "Rodriguez",
      "Wilson",
    ][Math.floor(Math.random() * 10)]
    const name = `${firstName} ${lastName}`
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`

    // Random join date between 1-5 years ago
    const today = new Date()
    const yearsAgo = Math.floor(Math.random() * 5) + 1
    const joinDate = new Date(
      today.getFullYear() - yearsAgo,
      Math.floor(Math.random() * 12),
      Math.floor(Math.random() * 28) + 1,
    )

    // Random status with 80% active, 10% inactive, 10% pending
    const statusRandom = Math.random()
    const status = statusRandom < 0.8 ? "active" : statusRandom < 0.9 ? "inactive" : "pending"

    await sql`
      INSERT INTO employees (
        employee_id, name, email, department, position, status, join_date
      ) VALUES (
        ${employeeId}, ${name}, ${email}, ${department}, ${position}, ${status}, ${joinDate.toISOString().split("T")[0]}
      )
    `
  }

  console.log("Sample employee data seeded successfully.")
}

// Run the setup if this script is executed directly
if (require.main === module) {
  setupEmployeesDatabase()
    .then((result) => {
      if (result.success) {
        console.log("Setup completed successfully.")
        process.exit(0)
      } else {
        console.error("Setup failed:", result.error)
        process.exit(1)
      }
    })
    .catch((error) => {
      console.error("Unhandled error during setup:", error)
      process.exit(1)
    })
}
