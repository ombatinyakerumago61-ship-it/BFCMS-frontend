import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '../../components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../../components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '../../components/ui/dropdown-menu';
import { toast } from 'sonner';
import {
  Users, Plus, Search, Filter, MoreVertical, Edit, Trash2, Eye,
  Download, UserCheck, UserX, QrCode, CreditCard, RefreshCw
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app"}/api`;
console.log("API URL:", API_URL);

const departmentLabels = {
  soprano: 'Soprano', alto: 'Alto', tenor: 'Tenor', bass: 'Bass',
  instruments: 'Instruments', media: 'Media/Technical'
};

const statusColors = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  suspended: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  exited: 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400'
};

export default function MembersList() {
  const { canManageMembers, user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedMember, setSelectedMember] = useState(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const isSuperAdmin = user?.role === 'super_admin';

  useEffect(() => { fetchMembers(); }, [departmentFilter, statusFilter]);

  const fetchMembers = async () => {
    try {
      const params = new URLSearchParams();
      if (departmentFilter !== 'all') params.append('department', departmentFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      const response = await axios.get(`${API_URL}/members?${params}`);
      setMembers(response.data);
    } catch (error) {
      toast.error('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (memberId, newStatus) => {
    try {
      await axios.put(`${API_URL}/members/${memberId}`, { status: newStatus });
      toast.success('Member status updated');
      fetchMembers();
    } catch (error) {
      toast.error('Failed to update member status');
    }
  };

  const handleDelete = async (memberId) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return;
    try {
      await axios.delete(`${API_URL}/members/${memberId}`);
      toast.success('Member deleted');
      fetchMembers();
    } catch (error) {
      toast.error('Failed to delete member');
    }
  };

  const showQrCode = async (member) => {
    setSelectedMember(member);
    const url = `${API_URL}/members/${member.id}/qrcode`;
    // Create blob URL from the endpoint
    try {
      const response = await axios.get(url, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(response.data);
      setQrCodeUrl(blobUrl);
      setQrDialogOpen(true);
    } catch (error) {
      toast.error('Failed to generate QR code');
    }
  };

  const downloadIdCard = async (member) => {
    try {
      const response = await axios.get(`${API_URL}/members/${member.membership_number}/idcard`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `idcard_${member.membership_number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('ID Card downloaded');
    } catch (error) {
      toast.error('Failed to download ID card');
    }
  };

  const showMemberDetails = (member) => {
    setSelectedMember(member);
    setViewDialogOpen(true);
  };

  const filteredMembers = members.filter(member => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      member.full_name.toLowerCase().includes(query) ||
      member.membership_number.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query)
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="members-list-page">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
              <Users className="w-8 h-8 text-[#F7931E]" />
              Members Directory
            </h1>
            <p className="text-muted-foreground mt-1">
              {members.length} registered members • QR codes & ID cards available
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={fetchMembers}>
              <RefreshCw className="w-4 h-4 mr-2" /> Refresh
            </Button>
            {(canManageMembers() || isSuperAdmin) && (
              <Link to="/members/add">
                <Button className="bg-[#1E3A5F] hover:bg-[#2B4F7F] rounded-full px-6" data-testid="add-member-btn">
                  <Plus className="w-5 h-5 mr-2" /> Add Member
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-[#1E3A5F] to-[#2B4F7F] text-white">
            <CardContent className="pt-4">
              <p className="text-white/70 text-sm">Total Members</p>
              <p className="text-3xl font-bold">{members.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="pt-4">
              <p className="text-white/70 text-sm">Active</p>
              <p className="text-3xl font-bold">{members.filter(m => m.status === 'active').length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white">
            <CardContent className="pt-4">
              <p className="text-white/70 text-sm">Suspended</p>
              <p className="text-3xl font-bold">{members.filter(m => m.status === 'suspended').length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-[#F7931E] to-[#FFD700] text-white">
            <CardContent className="pt-4">
              <p className="text-white/70 text-sm">Departments</p>
              <p className="text-3xl font-bold">{Object.keys(departmentLabels).length}</p>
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
                  placeholder="Search by name, membership number, or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {Object.entries(departmentLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="exited">Exited</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Members Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Member</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">QR & ID</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <span className="w-5 h-5 border-2 border-[#F7931E]/30 border-t-[#F7931E] rounded-full animate-spin inline-block mr-2" />
                      Loading members...
                    </TableCell>
                  </TableRow>
                ) : filteredMembers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                      <p className="text-muted-foreground">No members found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMembers.map((member) => (
                    <TableRow key={member.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#1E3A5F] flex items-center justify-center text-white font-bold">
                            {member.full_name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium">{member.full_name}</p>
                            <p className="text-xs text-[#F7931E] font-mono">{member.membership_number}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-[#1E3A5F]/10">
                          {departmentLabels[member.department]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">{member.email}</p>
                        <p className="text-xs text-muted-foreground">{member.phone}</p>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[member.status]}>
                          {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => showQrCode(member)} title="View QR Code">
                            <QrCode className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => downloadIdCard(member)} title="Download ID Card">
                            <CreditCard className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => showMemberDetails(member)}>
                              <Eye className="w-4 h-4 mr-2" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => showQrCode(member)}>
                              <QrCode className="w-4 h-4 mr-2" /> View QR Code
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => downloadIdCard(member)}>
                              <CreditCard className="w-4 h-4 mr-2" /> Download ID Card
                            </DropdownMenuItem>
                            {(canManageMembers() || isSuperAdmin) && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                  <Link to={`/members/${member.id}/edit`}>
                                    <Edit className="w-4 h-4 mr-2" /> Edit Member
                                  </Link>
                                </DropdownMenuItem>
                                {member.status === 'active' && (
                                  <DropdownMenuItem onClick={() => handleStatusChange(member.id, 'suspended')}>
                                    <UserX className="w-4 h-4 mr-2" /> Suspend
                                  </DropdownMenuItem>
                                )}
                                {member.status === 'suspended' && (
                                  <DropdownMenuItem onClick={() => handleStatusChange(member.id, 'active')}>
                                    <UserCheck className="w-4 h-4 mr-2" /> Reactivate
                                  </DropdownMenuItem>
                                )}
                                {isSuperAdmin && (
                                  <DropdownMenuItem onClick={() => handleDelete(member.id)} className="text-destructive">
                                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                                  </DropdownMenuItem>
                                )}
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* QR Code Dialog */}
        <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#F7931E]" />
                Member QR Code
              </DialogTitle>
            </DialogHeader>
            {selectedMember && (
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="bg-white p-4 rounded-lg shadow-lg">
                  {qrCodeUrl && <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />}
                </div>
                <div className="text-center">
                  <p className="font-bold text-lg">{selectedMember.full_name}</p>
                  <p className="text-[#F7931E] font-mono">{selectedMember.membership_number}</p>
                  <p className="text-sm text-muted-foreground capitalize">{selectedMember.department}</p>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Scan this QR code to verify member identity
                </p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Member Details Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Member Details</DialogTitle>
            </DialogHeader>
            {selectedMember && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#1E3A5F] flex items-center justify-center text-white text-2xl font-bold">
                    {selectedMember.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{selectedMember.full_name}</h3>
                    <p className="text-[#F7931E] font-mono">{selectedMember.membership_number}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Department</p>
                    <p className="font-medium capitalize">{selectedMember.department}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <Badge className={statusColors[selectedMember.status]}>{selectedMember.status}</Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedMember.email}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Phone</p>
                    <p className="font-medium">{selectedMember.phone}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">ID Number</p>
                    <p className="font-medium">{selectedMember.id_number}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Date Joined</p>
                    <p className="font-medium">{new Date(selectedMember.date_joined).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button className="flex-1" variant="outline" onClick={() => showQrCode(selectedMember)}>
                    <QrCode className="w-4 h-4 mr-2" /> View QR Code
                  </Button>
                  <Button className="flex-1 bg-[#F7931E] hover:bg-[#FFD700]" onClick={() => downloadIdCard(selectedMember)}>
                    <Download className="w-4 h-4 mr-2" /> Download ID Card
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <div className="text-sm text-muted-foreground text-center">
          Showing {filteredMembers.length} of {members.length} members
        </div>
      </div>
    </DashboardLayout>
  );
}
