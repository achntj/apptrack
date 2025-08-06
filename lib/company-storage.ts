export interface Company {
  id: string;
  company_name: string;
  linkedin_url?: string;
  yc_url?: string;
  message?: string;
  status_done: boolean;
  got_reply: boolean;
  created_at: string; 
  updated_at: string; 
}

const STORAGE_KEY = 'companies_data';

export class CompanyStorage {
  private getCompaniesFromStorage(): Company[] {
    if (typeof window === 'undefined') {
      return []; 
    }
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private saveCompaniesToStorage(companies: Company[]): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(companies));
    }
  }

  getAllCompanies(): Company[] {
    return this.getCompaniesFromStorage().sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  addCompany(company: Omit<Company, 'id' | 'created_at' | 'updated_at'>): Company {
    const companies = this.getCompaniesFromStorage();
    const newCompany: Company = {
      ...company,
      id: crypto.randomUUID(), 
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    companies.push(newCompany);
    this.saveCompaniesToStorage(companies);
    return newCompany;
  }

  updateCompany(id: string, updates: Partial<Company>): Company | null {
    const companies = this.getCompaniesFromStorage();
    const index = companies.findIndex(c => c.id === id);

    if (index === -1) {
      return null;
    }

    const updatedCompany = {
      ...companies[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    companies[index] = updatedCompany;
    this.saveCompaniesToStorage(companies);
    return updatedCompany;
  }

  deleteCompany(id: string): boolean {
    let companies = this.getCompaniesFromStorage();
    const initialLength = companies.length;
    companies = companies.filter(c => c.id !== id);
    this.saveCompaniesToStorage(companies);
    return companies.length < initialLength;
  }

  getStats() {
    const companies = this.getCompaniesFromStorage();
    const total = companies.length;
    const done = companies.filter(c => c.status_done).length;
    const replied = companies.filter(c => c.got_reply).length;
    
    return { total, done, replied };
  }
}

export const companyStorage = new CompanyStorage();

