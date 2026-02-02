import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { toast } from 'sonner';
import {
  FileText,
  Plus,
  Search,
  Download,
  Trash2,
  Upload,
  FolderOpen,
  File,
  User
} from 'lucide-react';

const API_URL = (process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app") + '/api';
console.log("API URL:", process.env.REACT_APP_API_URL);


const offices = [
  { value: 'chairperson', label: 'Chairperson' },
  { value: 'secretary', label: 'Secretary' },
  { value: 'disciplinary', label: 'Disciplinary' },
  { value: 'treasurer', label: 'Treasurer' },
  { value: 'inventory', label: 'Inventory' },
  { value: 'welfare', label: 'Welfare' }
];

const docCategories = [
  { value: 'constitution', label: 'Constitution & Bylaws' },
  { value: 'minutes', label: 'Meeting Minutes' },
  { value: 'letters', label: 'Official Letters' },
  { value: 'approvals', label: 'Approvals & Certifications' },
  { value: 'reports', label: 'Reports' },
  { value: 'other', label: 'Other Documents' }
];

export default function DocumentRepository() {
  const { canManageDocuments } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeOffice, setActiveOffice] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    office: '',
    category: '',
    file_name: '',
    file_data: ''
  });

  useEffect(() => {
    fetchDocuments();
  }, [activeOffice, categoryFilter]);

  const fetchDocuments = async () => {
    try {
      const params = new URLSearchParams();
      if (activeOffice !== 'all') params.append('office', activeOffice);
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      
      const response = await axios.get(`${API_URL}/documents?${params}`);
      setDocuments(response.data);
    } catch (error) {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!formData.title || !formData.office || !formData.category || !formData.file_data) {
      toast.error('Please fill in all fields and select a file');
      return;
    }

    try {
      await axios.post(`${API_URL}/documents`, formData);
      toast.success('Document uploaded successfully');
      setIsUploadDialogOpen(false);
      resetForm();
      fetchDocuments();
    } catch (error) {
      toast.error('Failed to upload document');
    }
  };

  const handleDownload = async (docId, fileName) => {
    try {
      const response = await axios.get(`${API_URL}/documents/${docId}/download`);
      const link = document.createElement('a');
      link.href = response.data.file_data;
      link.download = response.data.file_name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Download started');
    } catch (error) {
      toast.error('Failed to download document');
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    try {
      await axios.delete(`${API_URL}/documents/${docId}`);
      toast.success('Document deleted');
      fetchDocuments();
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          file_name: file.name,
          file_data: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      office: '',
      category: '',
      file_name: '',
      file_data: ''
    });
  };

  const filteredDocuments = documents.filter(doc => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      doc.title.toLowerCase().includes(query) ||
      doc.file_name.toLowerCase().includes(query)
    );
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="documents-page">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
              <FileText className="w-8 h-8 text-[#F7931E]" />
              Document Repository
            </h1>
            <p className="text-muted-foreground mt-1">
              Official documents organized by office
            </p>
          </div>
          {canManageDocuments() && (
            <Button
              onClick={() => setIsUploadDialogOpen(true)}
              className="bg-[#1E3A5F] hover:bg-[#2B4F7F] rounded-full px-6"
              data-testid="upload-doc-btn"
            >
              <Upload className="w-5 h-5 mr-2" /> Upload Document
            </Button>
          )}
        </div>

        {/* Office Tabs */}
        <Tabs value={activeOffice} onValueChange={setActiveOffice}>
          <TabsList className="bg-muted/50 p-1 rounded-xl h-auto flex-wrap">
            <TabsTrigger
              value="all"
              className="rounded-lg data-[state=active]:bg-[#1E3A5F] data-[state=active]:text-white"
            >
              All Offices
            </TabsTrigger>
            {offices.map((office) => (
              <TabsTrigger
                key={office.value}
                value={office.value}
                className="rounded-lg data-[state=active]:bg-[#1E3A5F] data-[state=active]:text-white"
              >
                {office.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Filters */}
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-input"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-48" data-testid="category-filter">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {docCategories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Documents Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-serif">Document</TableHead>
                  <TableHead className="font-serif">Office</TableHead>
                  <TableHead className="font-serif">Category</TableHead>
                  <TableHead className="font-serif">Uploaded By</TableHead>
                  <TableHead className="font-serif">Date</TableHead>
                  <TableHead className="font-serif text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <div className="flex items-center justify-center gap-2">
                        <span className="w-5 h-5 border-2 border-[#F7931E]/30 border-t-[#F7931E] rounded-full animate-spin" />
                        Loading documents...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredDocuments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <FolderOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                      <p className="text-muted-foreground">No documents found</p>
                      {canManageDocuments() && (
                        <Button variant="outline" className="mt-4" onClick={() => setIsUploadDialogOpen(true)}>
                          <Upload className="w-4 h-4 mr-2" /> Upload First Document
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDocuments.map((doc) => (
                    <TableRow key={doc.id} className="hover:bg-muted/50" data-testid={`doc-row-${doc.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-[#F7931E]/10 rounded-lg">
                            <File className="w-5 h-5 text-[#F7931E]" />
                          </div>
                          <div>
                            <p className="font-medium">{doc.title}</p>
                            <p className="text-xs text-muted-foreground">{doc.file_name}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {offices.find(o => o.value === doc.office)?.label || doc.office}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {docCategories.find(c => c.value === doc.category)?.label || doc.category}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <User className="w-4 h-4 text-muted-foreground" />
                          {doc.uploaded_by_name}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(doc.created_at)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleDownload(doc.id, doc.file_name)}
                            data-testid={`download-doc-${doc.id}`}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          {canManageDocuments() && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleDelete(doc.id)}
                              data-testid={`delete-doc-${doc.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Upload Dialog */}
        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">Upload Document</DialogTitle>
              <DialogDescription>Add a new document to the repository.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Document Title *</Label>
                <Input
                  placeholder="e.g., 2024 Annual Report"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  data-testid="doc-title"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Office *</Label>
                  <Select
                    value={formData.office}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, office: value }))}
                  >
                    <SelectTrigger data-testid="office-select">
                      <SelectValue placeholder="Select office" />
                    </SelectTrigger>
                    <SelectContent>
                      {offices.map((office) => (
                        <SelectItem key={office.value} value={office.value}>{office.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger data-testid="category-select">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {docCategories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>File *</Label>
                <Input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                  data-testid="file-input"
                />
                {formData.file_name && (
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <File className="w-4 h-4" />
                    {formData.file_name}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsUploadDialogOpen(false); resetForm(); }}>Cancel</Button>
              <Button onClick={handleUpload} className="bg-[#F7931E] hover:bg-[#FFD700] text-white" data-testid="submit-doc-btn">
                Upload Document
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
