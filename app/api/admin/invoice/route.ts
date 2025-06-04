
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const { mockClients, mockProjects, mockTaxTypes, mockInvoices } = await request.json();

    // Insert clients
    for (const client of mockClients) {
      await db.query(
        `INSERT INTO clients (id, name, email, phone) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING`,
        [client.id, client.name, client.email, client.phone]
      );
    }

    // Insert projects
    for (const project of mockProjects) {
      await db.query(
        `INSERT INTO projects (id, name, client_id) VALUES ($1,$2,$3) ON CONFLICT (id) DO NOTHING`,
        [project.id, project.name, project.clientId]
      );
    }

    // Insert tax types
    for (const tax of mockTaxTypes) {
      await db.query(
        `INSERT INTO tax_types (id, name, rate) VALUES ($1,$2,$3) ON CONFLICT (id) DO NOTHING`,
        [tax.id, tax.name, tax.rate]
      );
    }

    // Insert invoices and invoice items
    for (const invoice of mockInvoices) {
      await db.query(
        `INSERT INTO invoices
         (id, invoice_number, client_id, project_id, tax_type_id, issue_date, due_date, status, subtotal, tax_amount, total, notes, payment_method)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (id) DO NOTHING`,
        [
          invoice.id,
          invoice.invoiceNumber,
          invoice.clientId,
          invoice.projectId,
          invoice.taxTypeId,
          new Date(invoice.issueDate).toISOString().slice(0, 10),
          new Date(invoice.dueDate).toISOString().slice(0, 10),
          invoice.status,
          invoice.subtotal,
          invoice.taxAmount,
          invoice.total,
          invoice.notes,
          invoice.paymentMethod,
        ]
      );

      for (const item of invoice.items) {
        await db.query(
          `INSERT INTO invoice_items (id, invoice_id, description, quantity, rate, amount)
           VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
          [item.id, invoice.id, item.description, item.quantity, item.rate, item.amount]
        );
      }
    }

    return NextResponse.json({ success: true, message: "Mock data seeded successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to seed mock data' }, { status: 500 });
  }
}
