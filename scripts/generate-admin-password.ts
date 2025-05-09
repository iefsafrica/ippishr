import { generatePasswordHashSync } from "../lib/password-utils"

async function main() {
  const password = process.argv[2] || "admin123"

  try {
    const hash = await generatePasswordHashSync(password)
    console.log(`Password: ${password}`)
    console.log(`Hash: ${hash}`)
  } catch (error) {
    console.error("Error generating password hash:", error)
  }
}

main().catch(console.error)
