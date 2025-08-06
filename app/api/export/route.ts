import { NextRequest, NextResponse } from 'next/server';
import { companyDB } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'json';
    
    const companies = companyDB.getAllCompanies();
    
    if (format === 'csv') {
      const headers = ['Company Name', 'LinkedIn URL', 'YC URL', 'Message', 'Status Done', 'Got Reply', 'Created At'];
      const csvRows = [
        headers.join(','),
        ...companies.map(c => [
          `"${c.company_name}"`,
          `"${c.linkedin_url || ''}"`,
          `"${c.yc_url || ''}"`,
          `"${(c.message || '').replace(/"/g, '""')}"`,
          c.status_done ? 'Yes' : 'No',
          c.got_reply ? 'Yes' : 'No',
          c.created_at || ''
        ].join(','))
      ];
      
      return new NextResponse(csvRows.join('\n'), {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="companies-export.csv"'
        }
      });
    }
    
    // JSON format 
    const exportData = {
      export_date: new Date().toISOString(),
      total_companies: companies.length,
      stats: companyDB.getStats(),
      companies: companies.map(c => ({
        company_name: c.company_name,
        linkedin_url: c.linkedin_url,
        yc_url: c.yc_url,
        message: c.message,
        status_done: c.status_done,
        got_reply: c.got_reply,
        created_at: c.created_at
      }))
    };
    
    return NextResponse.json(exportData, {
      headers: {
        'Content-Disposition': 'attachment; filename="companies-export.json"'
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 });
  }
}

