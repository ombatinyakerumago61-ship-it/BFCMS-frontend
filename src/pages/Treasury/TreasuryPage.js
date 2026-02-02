import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { Textarea } from '../../components/ui/textarea';
import { Plus, Wallet, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API_URL = (process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app") + '/api';
console.log("API URL:", process.env.REACT_APP_API_URL);


export default function TreasuryPage() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({ current_balance: 0, total_income: 0, total_expenses: 0, total_contributions: 0 });
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    transaction_type: '',
    amount: '',
    description: '',
    category: '',
    reference: ''
  });

  const fetchData = async () => {
    try {
      const [recordsRes, summaryRes] = await Promise.all([
        axios.get(`${API_URL}/treasury`),
        axios.get(`${API_URL}/treasury/summary`)
      ]);
      setRecords(recordsRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      toast.error('Failed to load treasury data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/treasury`, {
        ...formData,
        amount: parseFloat(formData.amount)
      });
      toast.success('Transaction recorded successfully');
      setDialogOpen(false);
      setFormData({ transaction_type: '', amount: '', description: '', category: '', reference: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to record transaction');
    }
  };

  const formatCurrency = (amount) => `KES ${amount?.toLocaleString() || '0'}`;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#1E3A5F]">Treasury</h1>
            <p className="text-muted-foreground">Manage choir finances</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#1E3A5F] hover:bg-[#2B4F7F]">
                <Plus className="w-4 h-4 mr-2" /> Record Transaction
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Transaction</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Transaction Type</Label>
                  <Select value={formData.transaction_type} onValueChange={(v) => setFormData({...formData, transaction_type: v})}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Amount (KES)</Label>
                  <Input type="number" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} placeholder="Enter amount" />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={formData.category} onValueChange={(v) => setFormData({...formData, category: v})}>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tithe">Tithe</SelectItem>
                      <SelectItem value="offering">Offering</SelectItem>
                      <SelectItem value="donation">Donation</SelectItem>
                      <SelectItem value="event">Event Income</SelectItem>
                      <SelectItem value="equipment">Equipment</SelectItem>
                      <SelectItem value="transport">Transport</SelectItem>
                      <SelectItem value="welfare">Welfare</SelectItem>
                      <SelectItem value="utilities">Utilities</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Transaction description" />
                </div>
                <div>
                  <Label>Reference (Optional)</Label>
                  <Input value={formData.reference} onChange={(e) => setFormData({...formData, reference: e.target.value})} placeholder="Receipt/Invoice number" />
                </div>
                <Button type="submit" className="w-full bg-[#F7931E] hover:bg-[#FFD700]">Record Transaction</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-[#1E3A5F]">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Current Balance</p>
                  <p className="text-2xl font-bold text-[#1E3A5F]">{formatCurrency(summary.current_balance)}</p>
                </div>
                <Wallet className="w-10 h-10 text-[#1E3A5F]" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Income</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.total_income)}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Expenses</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.total_expenses)}</p>
                </div>
                <TrendingDown className="w-10 h-10 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-[#F7931E]">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Contributions</p>
                  <p className="text-2xl font-bold text-[#F7931E]">{formatCurrency(summary.total_contributions)}</p>
                </div>
                <DollarSign className="w-10 h-10 text-[#F7931E]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Transactions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Recorded By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>{new Date(record.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant={record.transaction_type === 'expense' ? 'destructive' : 'default'} className={record.transaction_type !== 'expense' ? 'bg-green-500' : ''}>
                        {record.transaction_type}
                      </Badge>
                    </TableCell>
                    <TableCell className="capitalize">{record.category}</TableCell>
                    <TableCell>{record.description}</TableCell>
                    <TableCell className={record.transaction_type === 'expense' ? 'text-red-600' : 'text-green-600'}>
                      {record.transaction_type === 'expense' ? '-' : '+'}{formatCurrency(record.amount)}
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(record.balance_after)}</TableCell>
                    <TableCell>{record.recorded_by_name}</TableCell>
                  </TableRow>
                ))}
                {records.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No transactions recorded yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
