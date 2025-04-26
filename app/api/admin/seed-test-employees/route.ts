import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function POST() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Check if tables exist, create them if they don't
    await sql`
      CREATE TABLE IF NOT EXISTS registrations (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'pending_approval',
        sub_status TEXT DEFAULT 'pending_approval',
        current_step TEXT NOT NULL DEFAULT 'submitted',
        source TEXT NOT NULL DEFAULT 'form',
        declaration BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        submitted_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS personal_info (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL REFERENCES registrations(registration_id),
        title TEXT,
        surname TEXT,
        first_name TEXT,
        other_names TEXT,
        phone_number TEXT,
        email TEXT,
        date_of_birth DATE,
        sex TEXT,
        marital_status TEXT,
        state_of_origin TEXT,
        lga TEXT,
        state_of_residence TEXT,
        address_state_of_residence TEXT,
        next_of_kin_name TEXT,
        next_of_kin_relationship TEXT,
        next_of_kin_phone_number TEXT,
        next_of_kin_address TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS employment_info (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL REFERENCES registrations(registration_id),
        employment_id_no TEXT,
        service_no TEXT,
        file_no TEXT,
        rank_position TEXT,
        department TEXT,
        organization TEXT,
        employment_type TEXT,
        probation_period TEXT,
        work_location TEXT,
        date_of_first_appointment DATE,
        gl TEXT,
        step TEXT,
        salary_structure TEXT,
        cadre TEXT,
        name_of_bank TEXT,
        account_number TEXT,
        pfa_name TEXT,
        rsapin TEXT,
        educational_background TEXT,
        certifications TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // Generate 5 test employees
    const testEmployees = [
      {
        id: "TEST001",
        name: "John Doe",
        email: "john.doe@example.com",
        department: "IT",
        position: "Developer",
      },
      {
        id: "TEST002",
        name: "Jane Smith",
        email: "jane.smith@example.com",
        department: "HR",
        position: "Manager",
      },
      {
        id: "TEST003",
        name: "Michael Johnson",
        email: "michael.johnson@example.com",
        department: "Finance",
        position: "Accountant",
      },
      {
        id: "TEST004",
        name: "Sarah Williams",
        email: "sarah.williams@example.com",
        department: "Marketing",
        position: "Specialist",
      },
      {
        id: "TEST005",
        name: "Robert Brown",
        email: "robert.brown@example.com",
        department: "Operations",
        position: "Coordinator",
      },
    ]

    // Insert test employees
    for (const employee of testEmployees) {
      const nameParts = employee.name.split(" ")
      const firstName = nameParts[0]
      const surname = nameParts[1]

      // Insert into registrations
      await sql`
        INSERT INTO registrations (
          registration_id, 
          status, 
          sub_status, 
          current_step, 
          source, 
          submitted_at
        ) VALUES (
          ${employee.id}, 
          'pending_approval', 
          'pending_approval', 
          'submitted', 
          'test', 
          NOW()
        )
        ON CONFLICT (registration_id) DO NOTHING
      `

      // Insert into personal_info
      await sql`
        INSERT INTO personal_info (
          registration_id,
          first_name,
          surname,
          email
        ) VALUES (
          ${employee.id},
          ${firstName},
          ${surname},
          ${employee.email}
        )
        ON CONFLICT DO NOTHING
      `

      // Insert into employment_info
      await sql`
        INSERT INTO employment_info (
          registration_id,
          department,
          rank_position
        ) VALUES (
          ${employee.id},
          ${employee.department},
          ${employee.position}
        )
        ON CONFLICT DO NOTHING
      `
    }

    return NextResponse.json({
      success: true,
      message: "Successfully seeded 5 test pending employees",
      employees: testEmployees,
    })
  } catch (error) {
    console.error("Error seeding test employees:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to seed test employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
