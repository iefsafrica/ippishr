"use server"

import { terminationService } from "../services/termination-service"

export async function setupTerminationsTable() {
  return await terminationService.setupTerminationsTable()
}
