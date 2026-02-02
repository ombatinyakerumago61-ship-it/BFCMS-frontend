import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Textarea } from '../../components/ui/textarea';
import { Plus, HandCoins, Users, Trophy } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API_URL = (process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app") + '/api';
console.log("API URL:", process.env.REACT_APP_API_URL);

export default function ContributionsPage() {
  const [contributions, setContributions] = useState([]);
  const [members, setMembers] = useState([]);
  const [summary, setSummary] = useState({ total_contributions: 0, by_type: [], top_contributors: [] });
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    member_id: '',
    amount: '',
    contribution_type: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const fetchData = async () => {
    try {
      const [contribRes, membersRes, summaryRes] = await Promise.all([
        axios.get(`${API_URL}/contributions`),
        axios.get(`${API_URL}/members`),
        axios.get(`${API_URL}/contributions/summary`)
      ]);
      setContributions(contribRes.data);
      setMembers(membersRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      toast.error('Failed to load contributions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.member_id || !formData.amount || !formData.contribution_type) {
      toast.error('Please fill all required fields');
      return;
    }
    try {
      await axios.post(`${API_URL}/contributions`, {
        ...formData,
        amount: parseFloat(formData.amount)
      });
      toast.success('Contribution recorded successfully');
      setDialogOpen(false);
      setFormData({ member_id: '', amount: '', contribution_type: '', description: '', date: new Date().toISOString().split('T')[0] });
      fetchData();
    } catch (error) {
      toast.error('Failed to record contribution');
    }
  };

  const formatCurrency = (amount) => `KES ${amount?.toLocaleString() || '0'}`;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#1E3A5F]">Contributions</h1>
            <p className="text-muted-foreground">Track member contributions transparently</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#1E3A5F] hover:bg-[#2B4F7F]">
                <Plus className="w-4 h-4 mr-2" /> Record Contribution
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Contribution</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Member *</Label>
                  <Select value={formData.member_id} onValueChange={(v) => setFormData({...formData, member_id: v})}>
                    <SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger>
                    <SelectContent>
                      {members.map((m) => (
                        <SelectItem key={m.id} value={m.id}>{m.full_name} ({m.membership_number})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Contribution Type *</Label>
                  <Select value={formData.contribution_type} onValueChange={(v) => setFormData({...formData, contribution_type: v})}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly_dues">Monthly Dues</SelectItem>
                      <SelectItem value="special_offering">Special Offering</SelectItem>
                      <SelectItem value="building_fund">Building Fund</SelectItem>
                      <SelectItem value="welfare">Welfare</SelectItem>
                      <SelectItem value="event">Event Contribution</SelectItem>
                      <SelectItem value="uniform">Uniform</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Amount (KES) *</Label>
                  <Input type="number" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} placeholder="Enter amount" />
                </div>
                <div>
                  <Label>Date</Label>
                  <Input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                </div>
                <div>
                  <Label>Description (Optional)</Label>
                  <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Additional notes" />
                </div>
                <Button type="submit" className="w-full bg-[#F7931E] hover:bg-[#FFD700]">Record Contribution</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-l-4 border-l-[#F7931E]">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Contributions</p>
                  <p className="text-2xl font-bold text-[#F7931E]">{formatCurrency(summary.total_contributions)}</p>
                </div>
                <HandCoins className="w-10 h-10 text-[#F7931E]" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-[#1E3A5F]">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Contributors</p>
                  <p className="text-2xl font-bold text-[#1E3A5F]">{summary.top_contributors?.length || 0}</p>
                </div>
                <Users className="w-10 h-10 text-[#1E3A5F]" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Top Contributor</p>
                  <p className="text-lg font-bold text-green-600">{summary.top_contributors?.[0]?.member_name || 'N/A'}</p>
                  <p className="text-sm text-muted-foreground">{formatCurrency(summary.top_contributors?.[0]?.total)}</p>
                </div>
                <Trophy className="w-10 h-10 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contributions Table */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>All Contributions</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Member</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Recorded By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contributions.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>{new Date(c.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{c.member_name}</p>
                          <p className="text-xs text-muted-foreground">{c.membership_number}</p>
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">{c.contribution_type.replace('_', ' ')}</TableCell>
                      <TableCell className="font-medium text-green-600">{formatCurrency(c.amount)}</TableCell>
                      <TableCell>{c.recorded_by}</TableCell>
                    </TableRow>
                  ))}
                  {contributions.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No contributions recorded yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Top Contributors */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Trophy className="w-5 h-5 text-[#F7931E]" /> Top Contributors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {summary.top_contributors?.map((contributor, index) => (
                  <div key={contributor._id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${index === 0 ? 'bg-[#F7931E]' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-700' : 'bg-gray-300'}`}>
                        {index + 1}
                      </span>
                      <span className="font-medium">{contributor.member_name}</span>
                    </div>
                    <span className="font-bold text-[#1E3A5F]">{formatCurrency(contributor.total)}</span>
                  </div>
                ))}
                {(!summary.top_contributors || summary.top_contributors.length === 0) && (
                  <p className="text-center text-muted-foreground py-4">No contributors yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
