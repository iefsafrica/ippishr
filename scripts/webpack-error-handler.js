// This script helps diagnose webpack errors
// Run with: node scripts/webpack-error-handler.js

const fs = require("fs")
const path = require("path")

// Common webpack error patterns and solutions
const errorPatterns = [
  {
    pattern: /Module not found/i,
    solution: "Check import paths and ensure all dependencies are installed",
  },
  {
    pattern: /Unexpected token/i,
    solution: "Syntax error in your code - check for missing brackets, semicolons, or quotes",
  },
  {
    pattern: /Cannot find module/i,
    solution: "Missing dependency or incorrect import path",
  },
  {
    pattern: /export .* was not found/i,
    solution: "The named export doesn't exist in the imported module",
  },
  {
    pattern: /Can't resolve/i,
    solution: "Module resolution error - check the import path and ensure the package is installed",
  },
]

// Function to scan for potential webpack issues
function scanForIssues(directory) {
  const issues = []

  function scanDir(dir) {
    const files = fs.readdirSync(dir)

    for (const file of files) {
      const fullPath = path.join(dir, file)
      const stats = fs.statSync(fullPath)

      if (stats.isDirectory() && !fullPath.includes("node_modules") && !fullPath.includes(".next")) {
        scanDir(fullPath)
      } else if (
        stats.isFile() &&
        (fullPath.endsWith(".js") || fullPath.endsWith(".ts") || fullPath.endsWith(".tsx"))
      ) {
        try {
          const content = fs.readFileSync(fullPath, "utf8")

          // Check for common issues
          if (content.includes("require(") && content.includes("import ")) {
            issues.push(`Mixed imports in ${fullPath} - mixing require() and import can cause webpack issues`)
          }

          if (content.includes("window.") && !content.includes("typeof window")) {
            issues.push(
              `Direct window access in ${fullPath} - use typeof window !== 'undefined' check for SSR compatibility`,
            )
          }

          if (content.includes("document.") && !content.includes("typeof document")) {
            issues.push(
              `Direct document access in ${fullPath} - use typeof document !== 'undefined' check for SSR compatibility`,
            )
          }

          // Check for dynamic imports without webpackChunkName
          if (content.includes("import(") && !content.includes("webpackChunkName")) {
            issues.push(
              `Dynamic import without webpackChunkName in ${fullPath} - consider adding /* webpackChunkName: "name" */ comment`,
            )
          }
        } catch (error) {
          console.error(`Error reading file ${fullPath}:`, error)
        }
      }
    }
  }

  scanDir(directory)
  return issues
}

console.log("Scanning for potential webpack issues...")
const issues = scanForIssues("./app")
console.log("\nPotential issues found:")
if (issues.length === 0) {
  console.log("No common issues detected!")
} else {
  issues.forEach((issue, index) => {
    console.log(`${index + 1}. ${issue}`)
  })
}

console.log("\nCommon webpack error patterns and solutions:")
errorPatterns.forEach((item, index) => {
  console.log(`${index + 1}. Error: ${item.pattern}`)
  console.log(`   Solution: ${item.solution}`)
})

console.log("\nTips to fix webpack errors:")
console.log("1. Check for syntax errors in your components")
console.log("2. Ensure all imports point to existing files and exports")
console.log("3. Verify all dependencies are installed and compatible")
console.log("4. Use dynamic imports for large dependencies")
console.log("5. Add proper SSR checks for browser-only code")
