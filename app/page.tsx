'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Trash2, Download, Plus, ExternalLink, Building2, Edit2, Save, X } from 'lucide-react';
import { companyStorage, type Company } from '@/lib/company-storage'; 

export default function LinkedInTracker() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    linkedin_url: '',
    yc_url: '',
    message: '',
    status_done: false,
    got_reply: false
  });

  const [editingCompany, setEditingCompany] = useState<string | null>(null); 
  const [editData, setEditData] = useState<Partial<Company>>({});

  useEffect(() => {
    
    const loadedCompanies = companyStorage.getAllCompanies();
    setCompanies(loadedCompanies);
    setIsLoading(false);
  }, []);

  const refreshCompanies = () => {
    setCompanies(companyStorage.getAllCompanies());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newCompany = companyStorage.addCompany(formData);
    setFormData({
      company_name: '',
      linkedin_url: '',
      yc_url: '',
      message: '',
      status_done: false,
      got_reply: false
    });
    setShowForm(false);
    refreshCompanies();
  };

  const updateCompanyStatus = (id: string, updates: Partial<Company>) => {
    companyStorage.updateCompany(id, updates);
    refreshCompanies();
  };

  const deleteCompany = (id: string) => {
    if (!confirm('Are you sure you want to delete this company?')) return;
    
    companyStorage.deleteCompany(id);
    refreshCompanies();
  };

  const exportData = (format: 'json' | 'csv') => {
    const companiesToExport = companyStorage.getAllCompanies();
    
    if (format === 'csv') {
      const headers = ['Company Name', 'LinkedIn URL', 'YC URL', 'Message', 'Status Done', 'Got Reply', 'Created At'];
      const csvRows = [
        headers.join(','),
        ...companiesToExport.map(c => [
          `"${c.company_name}"`,
          `"${c.linkedin_url || ''}"`,
          `"${c.yc_url || ''}"`,
          `"${(c.message || '').replace(/"/g, '""')}"`,
          c.status_done ? 'Yes' : 'No',
          c.got_reply ? 'Yes' : 'No',
          c.created_at || ''
        ].join(','))
      ];
      
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `companies-export.csv`;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } else { 
      const llmFriendlyData = {
        export_date: new Date().toISOString(),
        total_companies: companiesToExport.length,
        stats: companyStorage.getStats(),
        companies: companiesToExport.map(c => ({
          company_name: c.company_name,
          linkedin_url: c.linkedin_url,
          yc_url: c.yc_url,
          message: c.message,
          status_done: c.status_done,
          got_reply: c.got_reply,
          created_at: c.created_at
        }))
      };
      
      const blob = new Blob([JSON.stringify(llmFriendlyData, null, 2)], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `companies-export.json`;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  };

  const startEditing = (company: Company) => {
    setEditingCompany(company.id);
    setEditData({
      company_name: company.company_name,
      linkedin_url: company.linkedin_url || '',
      yc_url: company.yc_url || '',
      message: company.message || ''
    });
  };

  const cancelEditing = () => {
    setEditingCompany(null);
    setEditData({});
  };

  const saveEditing = () => {
    if (!editingCompany) return;
    
    companyStorage.updateCompany(editingCompany, editData);
    setEditingCompany(null);
    setEditData({});
    refreshCompanies();
  };

  const stats = companyStorage.getStats(); 

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Company Outreach Tracker</h1>
          </div>
          <p className="text-gray-600">Track your company outreach and responses</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Companies</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-600">{stats.done}</div>
              <div className="text-sm text-gray-600">Messages Sent</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-purple-600">{stats.replied}</div>
              <div className="text-sm text-gray-600">Got Replies</div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Company
          </Button>
          <Button variant="outline" onClick={() => exportData('json')} className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export JSON
          </Button>
          <Button variant="outline" onClick={() => exportData('csv')} className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>

        {/* Add Form */}
        {showForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Add New Company</CardTitle>
              <CardDescription>Track outreach to a new company</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="company_name">Company Name *</Label>
                    <Input
                      id="company_name"
                      value={formData.company_name}
                      onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                      placeholder="e.g. Acme Corp"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="linkedin_url">LinkedIn Company Page</Label>
                    <Input
                      id="linkedin_url"
                      type="url"
                      value={formData.linkedin_url}
                      onChange={(e) => setFormData({...formData, linkedin_url: e.target.value})}
                      placeholder="https://linkedin.com/company/..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="yc_url">YC Company URL</Label>
                    <Input
                      id="yc_url"
                      type="url"
                      value={formData.yc_url}
                      onChange={(e) => setFormData({...formData, yc_url: e.target.value})}
                      placeholder="https://ycombinator.com/companies/..."
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="message">Outreach Message</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    placeholder="Your outreach message to the company...\n\nYou can use multiple lines\nand they will be preserved!"
                    rows={4}
                    className="resize-none"
                  />
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="status_done"
                      checked={formData.status_done}
                      onCheckedChange={(checked) => setFormData({...formData, status_done: !!checked})}
                    />
                    <Label htmlFor="status_done">Message sent</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="got_reply"
                      checked={formData.got_reply}
                      onCheckedChange={(checked) => setFormData({...formData, got_reply: !!checked})}
                    />
                    <Label htmlFor="got_reply">Got reply</Label>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit">Add Company</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Companies List */}
        <div className="space-y-4">
          {companies.map((company) => (
            <Card key={company.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {editingCompany === company.id ? (
                      
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-5 h-5 text-gray-500" />
                          <Input
                            value={editData.company_name || ''}
                            onChange={(e) => setEditData({...editData, company_name: e.target.value})}
                            className="font-semibold text-lg"
                            placeholder="Company name"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label className="text-xs text-gray-500 uppercase tracking-wide">LinkedIn URL</Label>
                          <Input
                            type="url"
                            value={editData.linkedin_url || ''}
                            onChange={(e) => setEditData({...editData, linkedin_url: e.target.value})}
                            placeholder="https://linkedin.com/company/..."
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label className="text-xs text-gray-500 uppercase tracking-wide">YC URL</Label>
                          <Input
                            type="url"
                            value={editData.yc_url || ''}
                            onChange={(e) => setEditData({...editData, yc_url: e.target.value})}
                            placeholder="https://ycombinator.com/companies/..."
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label className="text-xs text-gray-500 uppercase tracking-wide">Message</Label>
                          <Textarea
                            value={editData.message || ''}
                            onChange={(e) => setEditData({...editData, message: e.target.value})}
                            placeholder="Your outreach message..."
                            rows={4}
                            className="resize-none"
                          />
                        </div>
                        
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              checked={company.status_done}
                              onCheckedChange={(checked) => 
                                updateCompanyStatus(company.id, { status_done: !!checked })
                              }
                            />
                            <Label className="text-sm">Message sent</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              checked={company.got_reply}
                              onCheckedChange={(checked) => 
                                updateCompanyStatus(company.id, { got_reply: !!checked })
                              }
                            />
                            <Label className="text-sm">Got reply</Label>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // View mode
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-5 h-5 text-gray-500" />
                          <h3 className="font-semibold text-lg">{company.company_name}</h3>
                          <div className="flex gap-1">
                            {company.status_done && <Badge variant="secondary">Sent</Badge>}
                            {company.got_reply && <Badge variant="default">Replied</Badge>}
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-2">
                          {company.linkedin_url && (
                            <a
                              href={company.linkedin_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline flex items-center gap-1 text-sm"
                            >
                              LinkedIn <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {company.yc_url && (
                            <a
                              href={company.yc_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-orange-600 hover:underline flex items-center gap-1 text-sm"
                            >
                              YC Profile <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        
                        {company.message && (
                          <div className="mb-3">
                            <Label className="text-xs text-gray-500 uppercase tracking-wide">Message</Label>
                            <div className="text-gray-700 text-sm bg-gray-50 p-3 rounded-md mt-1 border-l-2 border-blue-200">
                              <pre className="whitespace-pre-wrap font-sans">{company.message}</pre>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              checked={company.status_done}
                              onCheckedChange={(checked) => 
                                updateCompanyStatus(company.id, { status_done: !!checked })
                              }
                            />
                            <Label className="text-sm">Message sent</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              checked={company.got_reply}
                              onCheckedChange={(checked) => 
                                updateCompanyStatus(company.id, { got_reply: !!checked })
                              }
                            />
                            <Label className="text-sm">Got reply</Label>
                          </div>
                        </div>
                        
                        {company.created_at && (
                          <div className="mt-2 text-xs text-gray-400">
                            Added {new Date(company.created_at).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-1 ml-4">
                    {editingCompany === company.id ? (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={saveEditing}
                          className="text-green-600 hover:text-green-700"
                        >
                          <Save className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={cancelEditing}
                          className="text-gray-600 hover:text-gray-700"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditing(company)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteCompany(company.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {companies.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No companies added yet</p>
                <p className="text-sm text-gray-400">Click &quot;Add Company&quot; to start tracking your outreach!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

