import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'companies.db');
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

export interface Company {
  id?: number;
  company_name: string;
  linkedin_url?: string;
  yc_url?: string;
  message?: string;
  status_done: boolean;
  got_reply: boolean;
  created_at?: string;
  updated_at?: string;
}

export class CompanyDB {
  constructor() {
    // Initialize database schema
    this.initSchema();
  }

  private initSchema() {
    const schema = `
      CREATE TABLE IF NOT EXISTS companies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_name TEXT NOT NULL,
        linkedin_url TEXT,
        yc_url TEXT,
        message TEXT,
        status_done BOOLEAN DEFAULT FALSE,
        got_reply BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(company_name);
      CREATE INDEX IF NOT EXISTS idx_companies_status ON companies(status_done, got_reply);
    `;
    
    db.exec(schema);
  }

  getAllCompanies(): Company[] {
    const stmt = db.prepare('SELECT * FROM companies ORDER BY created_at DESC');
    return stmt.all() as Company[];
  }

  addCompany(company: Omit<Company, 'id' | 'created_at' | 'updated_at'>): Company {
    const stmt = db.prepare(`
      INSERT INTO companies (company_name, linkedin_url, yc_url, message, status_done, got_reply)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      company.company_name,
      company.linkedin_url || null,
      company.yc_url || null,
      company.message || null,
      company.status_done ? 1 : 0,
      company.got_reply ? 1 : 0
    );
    
    return this.getCompanyById(result.lastInsertRowid as number)!;
  }

  updateCompany(id: number, updates: Partial<Company>): Company | null {
    const setClause = Object.keys(updates)
      .filter(key => key !== 'id' && key !== 'created_at')
      .map(key => `${key} = ?`)
      .join(', ');
    
    if (!setClause) return null;
    
    const values = Object.entries(updates)
      .filter(([key]) => key !== 'id' && key !== 'created_at')
      .map(([, value]) => {
        if (typeof value === 'boolean') return value ? 1 : 0;
        return value;
      });
    
    const stmt = db.prepare(`
      UPDATE companies 
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(...values, id);
    return this.getCompanyById(id);
  }

  deleteCompany(id: number): boolean {
    const stmt = db.prepare('DELETE FROM companies WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  private getCompanyById(id: number): Company | null {
    const stmt = db.prepare('SELECT * FROM companies WHERE id = ?');
    return stmt.get(id) as Company | null;
  }

  getStats() {
    const totalStmt = db.prepare('SELECT COUNT(*) as total FROM companies');
    const doneStmt = db.prepare('SELECT COUNT(*) as done FROM companies WHERE status_done = 1');
    const repliedStmt = db.prepare('SELECT COUNT(*) as replied FROM companies WHERE got_reply = 1');
    
    const total = (totalStmt.get() as any).total;
    const done = (doneStmt.get() as any).done;
    const replied = (repliedStmt.get() as any).replied;
    
    return { total, done, replied };
  }
}

export const companyDB = new CompanyDB();

