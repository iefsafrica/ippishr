
import { NextResponse } from 'next/server'
import { db } from '@/lib/db' // create a pool later since theres no pool

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      invoice_number,
      client_id,
      project_id,
      tax_type_id,
      issue_date,
      due_date,
      status,
      subtotal,
      tax_amount,
      total,
      notes,
      payment_method,
      items, 
    } = body

    // Insert into invoices
    const result = await db.query(
      `INSERT INTO invoices (
        invoice_number, client_id, project_id, tax_type_id,
        issue_date, due_date, status, subtotal,
        tax_amount, total, notes, payment_method
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
      [
        invoice_number,
        client_id,
        project_id,
        tax_type_id,
        issue_date,
        due_date,
        status,
        subtotal,
        tax_amount,
        total,
        notes,
        payment_method,
      ]
    )

    const invoiceId = result.rows[0].id

    // Insert invoice items
    for (const item of items) {
      await db.query(
        `INSERT INTO invoice_items (
          invoice_id, description, quantity, rate, amount
        ) VALUES ($1, $2, $3, $4, $5)`,
        [
          invoiceId,
          item.description,
          item.quantity,
          item.rate,
          item.amount,
        ]
      )
    }

    return NextResponse.json({ success: true, invoiceId })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Failed to store invoice' },
      { status: 500 }
    )
  }
}
