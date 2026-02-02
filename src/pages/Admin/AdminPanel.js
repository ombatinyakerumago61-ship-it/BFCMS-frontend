import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/ui/dialog';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Shield, Users, Key, UserPlus, Trash2, RefreshCw, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';

const API_URL = (process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app") + '/api';
console.log("API URL:", process.env.REACT_APP_API_URL);

const PRIMARY_ADMIN_EMAIL = 'ombatinyakeruma.go61@gmail.com';

export default function AdminPanel() {
  const { user } = useAuth();
  const [systemInfo, setSystemInfo] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resetPasswordDialog, setResetPasswordDialog] = useState({ open: false, email: '', newPassword: '' });
  const [promoteDialog, setPromoteDialog] = useState({ open: false, email: '' });

  const isPrimaryAdmin = user?.email === PRIMARY_ADMIN_EMAIL;

  const fetchData = async () => {
    try {
      const [infoRes, usersRes] = await Promise.all([
        axios.get(`${API_URL}/admin/system-info`),
        axios.get(`${API_URL}/users`)
      ]);
      setSystemInfo(infoRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleResetPassword = async () => {
    try {
      await axios.post(`${API_URL}/admin/reset-user-password?user_email=${resetPasswordDialog.email}&new_password=${resetPasswordDialog.newPassword}`);
      toast.success('Password reset successfully');
      setResetPasswordDialog({ open: false, email: '', newPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to reset password');
    }
  };

  const handlePromoteToAdmin = async () => {
    try {
      await axios.post(`${API_URL}/admin/promote-to-admin?user_email=${promoteDialog.email}`);
      toast.success('User promoted to super admin');
      setPromoteDialog({ open: false, email: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to promote user');
    }
  };

  const handleRemoveUser = async (userId, email) => {
    if (email === PRIMARY_ADMIN_EMAIL) {
      toast.error('Cannot remove primary administrator');
      return;
    }
    if (!window.confirm(`Are you sure you want to remove ${email}?`)) return;
    
    try {
      await axios.delete(`${API_URL}/admin/remove-user/${userId}`);
      toast.success('User removed successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to remove user');
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'super_admin': return 'bg-red-500';
      case 'chairperson': return 'bg-purple-500';
      case 'secretary': return 'bg-blue-500';
      case 'treasurer': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <span className="w-8 h-8 border-4 border-[#F7931E]/30 border-t-[#F7931E] rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#1E3A5F] flex items-center gap-3">
              <Shield className="w-8 h-8 text-[#F7931E]" />
              Admin Panel
            </h1>
            <p className="text-muted-foreground">System administration and user management</p>
          </div>
          <Button onClick={fetchData} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" /> Refresh
          </Button>
        </div>

        {!isPrimaryAdmin && (
          <Alert className="border-amber-500 bg-amber-50">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              You are logged in as a Super Admin, but some actions are restricted to the Primary Administrator only.
            </AlertDescription>
          </Alert>
        )}

        {isPrimaryAdmin && (
          <Alert className="border-green-500 bg-green-50">
            <Shield className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <strong>Primary Administrator</strong> - You have full control over all system functions.
            </AlertDescription>
          </Alert>
        )}

        {/* System Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-[#1E3A5F]">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">{systemInfo?.total_users || 0}</p>
                </div>
                <Users className="w-10 h-10 text-[#1E3A5F]" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-[#F7931E]">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Members</p>
                  <p className="text-2xl font-bold">{systemInfo?.total_members || 0}</p>
                </div>
                <Users className="w-10 h-10 text-[#F7931E]" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Super Admins</p>
                  <p className="text-2xl font-bold">{systemInfo?.role_distribution?.super_admin || 0}</p>
                </div>
                <Shield className="w-10 h-10 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Primary Admin</p>
                  <p className="text-sm font-medium truncate">{systemInfo?.primary_admin}</p>
                </div>
                <Key className="w-10 h-10 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Management Table */}
        <Card>
          <CardHeader>
            <CardTitle>All System Users</CardTitle>
            <CardDescription>Manage user accounts and permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} className={u.email === PRIMARY_ADMIN_EMAIL ? 'bg-green-50' : ''}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{u.full_name}</span>
                        {u.email === PRIMARY_ADMIN_EMAIL && (
                          <Badge className="bg-green-500 text-xs">Primary</Badge>
                        )}
                        {u.email === user?.email && (
                          <Badge variant="outline" className="text-xs">You</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Badge className={getRoleBadgeColor(u.role)}>
                        {u.role.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(u.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setResetPasswordDialog({ open: true, email: u.email, newPassword: '' })}
                          disabled={u.role === 'super_admin' && !isPrimaryAdmin}
                        >
                          <Key className="w-3 h-3 mr-1" /> Reset PW
                        </Button>
                        {isPrimaryAdmin && u.role !== 'super_admin' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-purple-600 border-purple-600"
                            onClick={() => setPromoteDialog({ open: true, email: u.email })}
                          >
                            <UserPlus className="w-3 h-3 mr-1" /> Promote
                          </Button>
                        )}
                        {u.email !== PRIMARY_ADMIN_EMAIL && (isPrimaryAdmin || u.role !== 'super_admin') && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRemoveUser(u.id, u.email)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Reset Password Dialog */}
        <Dialog open={resetPasswordDialog.open} onOpenChange={(open) => setResetPasswordDialog({ ...resetPasswordDialog, open })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset User Password</DialogTitle>
              <DialogDescription>Set a new password for {resetPasswordDialog.email}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>New Password</Label>
                <Input
                  type="password"
                  value={resetPasswordDialog.newPassword}
                  onChange={(e) => setResetPasswordDialog({ ...resetPasswordDialog, newPassword: e.target.value })}
                  placeholder="Enter new password"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setResetPasswordDialog({ open: false, email: '', newPassword: '' })}>Cancel</Button>
              <Button onClick={handleResetPassword} className="bg-[#F7931E]">Reset Password</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Promote to Admin Dialog */}
        <Dialog open={promoteDialog.open} onOpenChange={(open) => setPromoteDialog({ ...promoteDialog, open })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Promote to Super Admin</DialogTitle>
              <DialogDescription>
                Are you sure you want to promote <strong>{promoteDialog.email}</strong> to Super Administrator?
                This will give them full access to the system.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPromoteDialog({ open: false, email: '' })}>Cancel</Button>
              <Button onClick={handlePromoteToAdmin} className="bg-red-500 hover:bg-red-600">Confirm Promotion</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
