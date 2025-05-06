"use server"

import { terminationService } from "../services/termination-service"

export async function setupTerminationsTable() {
  try {
    const result = await terminationService.setupTerminationsTable()
    return result
  } catch (error) {
    console.error("Error in setup terminations table action:", error)
    return { success: false, message: "Failed to set up terminations table" }
  }
}
