import { NextResponse } from 'next/server';
import { getContacts, ensureDb } from '@/lib/db';
import * as XLSX from 'xlsx';

export async function GET() {
  try {
    await ensureDb();
    const contacts = getContacts() as Array<{
      id: number;
      name: string;
      email: string;
      subject: string;
      message: string;
      status: string;
      created_at: string;
      updated_at: string;
    }>;

    const data = contacts.map((contact) => ({
      ID: contact.id,
      Name: contact.name,
      Email: contact.email,
      Subject: contact.subject || '',
      Message: contact.message,
      Status: contact.status,
      'Created At': contact.created_at,
      'Updated At': contact.updated_at,
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    worksheet['!cols'] = [
      { wch: 5 }, { wch: 20 }, { wch: 30 }, { wch: 25 },
      { wch: 50 }, { wch: 10 }, { wch: 20 }, { wch: 20 },
    ];
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename=contacts.xlsx',
      },
    });
  } catch (error) {
    console.error('Error exporting contacts:', error);
    return NextResponse.json({ error: 'Failed to export contacts' }, { status: 500 });
  }
}
