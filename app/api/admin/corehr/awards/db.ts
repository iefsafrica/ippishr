import { Pool } from 'pg';
import { Award, AwardInput } from './types';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const pool = new Pool({
  connectionString,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

export class AwardDB {
  static async createTable(): Promise<void> {
    const query = `
      CREATE TABLE IF NOT EXISTS awards (
        id TEXT PRIMARY KEY,
        employee_id TEXT NOT NULL,
        employee_name TEXT NOT NULL,
        department TEXT NOT NULL CHECK (department IN ('Finance','Human Resources','Information Technology','Customer Service','Sales','Operations','Legal')),
        award_type TEXT NOT NULL CHECK (award_type IN ('Employee of the Month','Long Service Award','Innovation Award','Customer Excellence Award','Sales Champion','Leadership Award')),
        gift_item TEXT NOT NULL,
        cash_price NUMERIC NOT NULL CHECK (cash_price >= 0),
        award_date DATE NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('Pending','Approved','Rejected')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    try {
      await pool.query(query);
    } catch (error) {
      throw error;
    }
  }

  static async getAwards(query: any): Promise<Award[]> {
    try {
      let sql = 'SELECT * FROM awards WHERE 1=1';
      const values: any[] = [];
      let paramIndex = 1;

      if (query.employeeId) {
        sql += ` AND employee_id ILIKE $${paramIndex++}`;
        values.push(`%${query.employeeId}%`);
      }
      if (query.employeeName) {
        sql += ` AND employee_name ILIKE $${paramIndex++}`;
        values.push(`%${query.employeeName}%`);
      }
      if (query.department) {
        sql += ` AND department = $${paramIndex++}`;
        values.push(query.department);
      }
      if (query.awardType) {
        sql += ` AND award_type = $${paramIndex++}`;
        values.push(query.awardType);
      }
      if (query.awardDate) {
        sql += ` AND award_date = $${paramIndex++}`;
        values.push(query.awardDate);
      }
      if (query.status) {
        sql += ` AND status = $${paramIndex++}`;
        values.push(query.status);
      }

      const result = await pool.query(sql, values);
      return result.rows.map(row => ({
        ...row,
        awardDate: new Date(row.award_date),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at)
      }));
    } catch (error) {
      throw error;
    }
  }

  static async getAwardById(id: string): Promise<Award | null> {
    try {
      const result = await pool.query('SELECT * FROM awards WHERE id = $1', [id]);
      if (!result.rows[0]) {
        return null;
      }
      const row = result.rows[0];
      return {
        ...row,
        awardDate: new Date(row.award_date),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at)
      };
    } catch (error) {
      throw error;
    }
  }

  static async createAward(data: AwardInput): Promise<Award> {
    const id = `AWARD-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    const query = `
      INSERT INTO awards (
        id, employee_id, employee_name, department, award_type, gift_item,
        cash_price, award_date, description, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;
    try {
      const result = await pool.query(query, [
        id,
        data.employeeId,
        data.employeeName,
        data.department,
        data.awardType,
        data.giftItem,
        data.cashPrice,
        data.awardDate,
        data.description,
        data.status
      ]);
      const row = result.rows[0];
      return {
        ...row,
        awardDate: new Date(row.award_date),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at)
      };
    } catch (error) {
      throw error;
    }
  }

  static async updateAward(id: string, data: Partial<AwardInput>): Promise<Award | null> {
    const query = `
      UPDATE awards
      SET 
        employee_id = COALESCE($2, employee_id),
        employee_name = COALESCE($3, employee_name),
        department = COALESCE($4, department),
        award_type = COALESCE($5, award_type),
        gift_item = COALESCE($6, gift_item),
        cash_price = COALESCE($7, cash_price),
        award_date = COALESCE($8, award_date),
        description = COALESCE($9, description),
        status = COALESCE($10, status),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    try {
      const result = await pool.query(query, [
        id,
        data.employeeId,
        data.employeeName,
        data.department,
        data.awardType,
        data.giftItem,
        data.cashPrice,
        data.awardDate,
        data.description,
        data.status
      ]);
      if (!result.rows[0]) {
        return null;
      }
      const row = result.rows[0];
      return {
        ...row,
        awardDate: new Date(row.award_date),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at)
      };
    } catch (error) {
      throw error;
    }
  }

  static async deleteAward(id: string): Promise<void> {
    try {
      const result = await pool.query('DELETE FROM awards WHERE id = $1', [id]);
      if (result.rowCount === 0) {
        throw new Error('Award not found');
      }
    } catch (error) {
      throw error;
    }
  }
}

AwardDB.createTable();

process.on('SIGINT', async () => {
  await pool.end();
  process.exit(0);
});

export { pool };
