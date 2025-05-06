import { sql } from "@/lib/db-connection"

export async function tableExists(tableName: string): Promise<boolean> {
  try {
    const result = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = ${tableName}
      ) as exists
    `
    return result[0]?.exists === true
  } catch (error) {
    console.error(`Error checking if table ${tableName} exists:`, error)
    return false
  }
}

export async function columnExists(tableName: string, columnName: string): Promise<boolean> {
  try {
    const result = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public'
        AND table_name = ${tableName}
        AND column_name = ${columnName}
      ) as exists
    `
    return result[0]?.exists === true
  } catch (error) {
    console.error(`Error checking if column ${columnName} in table ${tableName} exists:`, error)
    return false
  }
}

export async function executeQuery(query: string, params: any[] = []): Promise<any> {
  try {
    // Convert the query and params to a tagged template literal
    // This is a simplified approach - in a real app, you might need more sophisticated parameter handling
    return await sql.raw(query, params)
  } catch (error) {
    console.error("Error executing query:", error)
    throw error
  }
}
