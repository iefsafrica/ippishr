import { NextResponse } from "next/server";
import { db } from "@/lib/db";

interface Promotion {
  id: string;
  employee: string;
  employeeId: string;
  company: string;
  promotionTitle: string;
  date: string;
  previousPosition: string;
  details: string;
}

export async function GET() {
  try {
    const query =
      'SELECT id, employee, employee_id AS "employeeId", company, promotion_title AS "promotionTitle", TO_CHAR(promotion_date, \'YYYY-MM-DD\') AS date, previous_position AS "previousPosition", details FROM promotion';
    const result = await db.query(query);

    const promotions: Promotion[] = result.rows.map((row) => ({
      id: row.id,
      employee: row.employee,
      employeeId: row.employeeId,
      company: row.company,
      promotionTitle: row.promotionTitle,
      date: row.date,
      previousPosition: row.previousPosition,
      details: row.details,
    }));

    return NextResponse.json(promotions);
  } catch (error) {
    console.error("Failed to fetch promotions:", error);
    return NextResponse.json(
      { error: "Failed to retrieve promotions." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const {
      employee,
      employeeId,
      company,
      promotionTitle,
      date,
      previousPosition,
      details,
    }: Omit<Promotion, "id"> = await request.json();

    const query = `
            INSERT INTO Promotions (
                employee,
                employee_id,
                company,
                promotion_title,
                promotion_date,
                previous_position,
                details
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id, employee, employee_id AS "employeeId", company, promotion_title AS "promotionTitle", TO_CHAR(promotion_date, 'YYYY-MM-DD') AS date, previous_position AS "previousPosition", details;
        `;
    const params = [
      employee,
      employeeId,
      company,
      promotionTitle,
      new Date(date),
      previousPosition,
      details,
    ];

    const result = await db.query(query, params);
    const newPromotion: Promotion = {
      id: result.rows[0].id,
      employee: result.rows[0].employee,
      employeeId: result.rows[0].employeeId,
      company: result.rows[0].company,
      promotionTitle: result.rows[0].promotionTitle,
      date: result.rows[0].date,
      previousPosition: result.rows[0].previousPosition,
      details: result.rows[0].details,
    };

    return NextResponse.json(newPromotion, { status: 201 });
  } catch (error) {
    console.error("Failed to add promotion:", error);
    return NextResponse.json(
      { error: "Failed to add promotion." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const {
      id,
      employee,
      employeeId,
      company,
      promotionTitle,
      date,
      previousPosition,
      details,
    }: Promotion = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Promotion ID is required for update." },
        { status: 400 }
      );
    }

    const query = `
            UPDATE Promotions
            SET
                employee = $2,
                employee_id = $3,
                company = $4,
                promotion_title = $5,
                promotion_date = $6,
                previous_position = $7,
                details = $8
            WHERE id = $1
            RETURNING id, employee, employee_id AS "employeeId", company, promotion_title AS "promotionTitle", TO_CHAR(promotion_date, 'YYYY-MM-DD') AS date, previous_position AS "previousPosition", details;
        `;
    const params = [
      id,
      employee,
      employeeId,
      company,
      promotionTitle,
      new Date(date),
      previousPosition,
      details,
    ];

    const result = await db.query(query, params);

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Promotion not found." },
        { status: 404 }
      );
    }

    const updatedPromotion: Promotion = {
      id: result.rows[0].id,
      employee: result.rows[0].employee,
      employeeId: result.rows[0].employeeId,
      company: result.rows[0].company,
      promotionTitle: result.rows[0].promotionTitle,
      date: result.rows[0].date,
      previousPosition: result.rows[0].previousPosition,
      details: result.rows[0].details,
    };

    return NextResponse.json(updatedPromotion);
  } catch (error) {
    console.error("Failed to update promotion:", error);
    return NextResponse.json(
      { error: "Failed to update promotion." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Promotion ID is required for deletion." },
        { status: 400 }
      );
    }

    const query = "DELETE FROM promotion WHERE id = $1 RETURNING id;";
    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Promotion not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Promotion deleted successfully.",
      id: result.rows[0].id,
    });
  } catch (error) {
    console.error("Failed to delete promotion:", error);
    return NextResponse.json(
      { error: "Failed to delete promotion." },
      { status: 500 }
    );
  }
}
