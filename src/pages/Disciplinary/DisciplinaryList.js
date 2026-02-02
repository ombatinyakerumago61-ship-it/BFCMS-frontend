import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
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
import { toast } from 'sonner';
import {
  AlertTriangle,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Clock,
  FileText,
  Gavel
} from 'lucide-react';

const API_URL = (process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app") + '/api';
console.log("API URL:", process.env.REACT_APP_API_URL);

const statusColors = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
};

export default function DisciplinaryList() {
  const { canManageDisciplinary } = useAuth();
  const [cases, setCases] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [formData, setFormData] = useState({
    member_id: '',
    case_description: ''
  });
  const [updateData, setUpdateData] = useState({
    committee_decision: '',
    sanctions: '',
    status: ''
  });

  useEffect(() => {
    fetchCases();
    fetchMembers();
  }, [statusFilter]);

  const fetchCases = async () => {
    try {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const response = await axios.get(`${API_URL}/disciplinary${params}`);
      setCases(response.data);
    } catch (error) {
      toast.error('Failed to load disciplinary cases');
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await axios.get(`${API_URL}/members?status=active`);
      setMembers(response.data);
    } catch (error) {
      console.error('Failed to load members');
    }
  };

  const handleAddCase = async () => {
    if (!formData.member_id || !formData.case_description) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await axios.post(`${API_URL}/disciplinary`, formData);
      toast.success('Case created successfully');
      setIsAddDialogOpen(false);
      setFormData({ member_id: '', case_description: '' });
      fetchCases();
    } catch (error) {
      toast.error('Failed to create case');
    }
  };

  const handleUpdateCase = async () => {
    if (!selectedCase) return;

    try {
      await axios.put(`${API_URL}/disciplinary/${selectedCase.id}`, updateData);
      toast.success('Case updated successfully');
      setIsUpdateDialogOpen(false);
      setSelectedCase(null);
      setUpdateData({ committee_decision: '', sanctions: '', status: '' });
      fetchCases();
    } catch (error) {
      toast.error('Failed to update case');
    }
  };

  const openUpdateDialog = (caseItem) => {
    setSelectedCase(caseItem);
    setUpdateData({
      committee_decision: caseItem.committee_decision || '',
      sanctions: caseItem.sanctions || '',
      status: caseItem.status
    });
    setIsUpdateDialogOpen(true);
  };

  const filteredCases = cases.filter(caseItem => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      caseItem.member_name.toLowerCase().includes(query) ||
      caseItem.membership_number.toLowerCase().includes(query) ||
      caseItem.case_description.toLowerCase().includes(query)
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="disciplinary-page">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-[#F7931E]" />
              Disciplinary Records
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage disciplinary cases and decisions
            </p>
          </div>
          {canManageDisciplinary() && (
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-[#1E3A5F] hover:bg-[#2B4F7F] rounded-full px-6"
              data-testid="add-case-btn"
            >
              <Plus className="w-5 h-5 mr-2" /> Log New Case
            </Button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-900/10 border-amber-200 dark:border-amber-800">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-amber-500 rounded-xl">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-amber-800 dark:text-amber-200">Pending Cases</p>
                <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                  {cases.filter(c => c.status === 'pending').length}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/10 border-green-200 dark:border-green-800">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-green-500 rounded-xl">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-green-800 dark:text-green-200">Resolved Cases</p>
                <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                  {cases.filter(c => c.status === 'resolved').length}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-[#1E3A5F] rounded-xl">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Cases</p>
                <p className="text-2xl font-bold">{cases.length}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search cases..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-input"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40" data-testid="status-filter">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Cases Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-serif">Member</TableHead>
                  <TableHead className="font-serif">Case Description</TableHead>
                  <TableHead className="font-serif">Date Reported</TableHead>
                  <TableHead className="font-serif">Decision</TableHead>
                  <TableHead className="font-serif">Status</TableHead>
                  {canManageDisciplinary() && <TableHead className="font-serif text-right">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <div className="flex items-center justify-center gap-2">
                        <span className="w-5 h-5 border-2 border-[#F7931E]/30 border-t-[#F7931E] rounded-full animate-spin" />
                        Loading cases...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredCases.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                      <p className="text-muted-foreground">No disciplinary cases found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCases.map((caseItem) => (
                    <TableRow key={caseItem.id} className="hover:bg-muted/50" data-testid={`case-row-${caseItem.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{caseItem.member_name}</p>
                          <p className="text-xs font-mono text-muted-foreground">{caseItem.membership_number}</p>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <p className="truncate">{caseItem.case_description}</p>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{caseItem.date_reported}</TableCell>
                      <TableCell>
                        {caseItem.committee_decision ? (
                          <span className="text-sm">{caseItem.committee_decision}</span>
                        ) : (
                          <span className="text-muted-foreground text-sm">Pending review</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[caseItem.status]}>
                          {caseItem.status === 'pending' ? <Clock className="w-3 h-3 mr-1" /> : <CheckCircle className="w-3 h-3 mr-1" />}
                          {caseItem.status.charAt(0).toUpperCase() + caseItem.status.slice(1)}
                        </Badge>
                      </TableCell>
                      {canManageDisciplinary() && (
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openUpdateDialog(caseItem)}
                            className="rounded-full"
                            data-testid={`update-case-${caseItem.id}`}
                          >
                            <Gavel className="w-4 h-4 mr-2" /> Update
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add Case Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Log New Disciplinary Case</DialogTitle>
              <DialogDescription>
                Create a new disciplinary case record.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Member</Label>
                <Select
                  value={formData.member_id}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, member_id: value }))}
                >
                  <SelectTrigger data-testid="member-select">
                    <SelectValue placeholder="Select member" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.full_name} ({member.membership_number})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Case Description</Label>
                <Textarea
                  placeholder="Describe the case..."
                  value={formData.case_description}
                  onChange={(e) => setFormData(prev => ({ ...prev, case_description: e.target.value }))}
                  rows={4}
                  data-testid="case-description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddCase} className="bg-[#F7931E] hover:bg-[#FFD700] text-white" data-testid="submit-case-btn">
                Create Case
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Update Case Dialog */}
        <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Update Case Decision</DialogTitle>
              <DialogDescription>
                Record the committee's decision and any sanctions.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Committee Decision</Label>
                <Textarea
                  placeholder="Enter the committee's decision..."
                  value={updateData.committee_decision}
                  onChange={(e) => setUpdateData(prev => ({ ...prev, committee_decision: e.target.value }))}
                  rows={3}
                  data-testid="committee-decision"
                />
              </div>
              <div className="space-y-2">
                <Label>Sanctions (if any)</Label>
                <Textarea
                  placeholder="Enter sanctions..."
                  value={updateData.sanctions}
                  onChange={(e) => setUpdateData(prev => ({ ...prev, sanctions: e.target.value }))}
                  rows={2}
                  data-testid="sanctions"
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={updateData.status}
                  onValueChange={(value) => setUpdateData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger data-testid="status-select">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateCase} className="bg-[#1E3A5F] hover:bg-[#2B4F7F]" data-testid="update-case-btn">
                Update Case
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
