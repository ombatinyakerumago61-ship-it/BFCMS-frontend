import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from "../../api/api"; // ✅ use shared instance
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { toast } from 'sonner';
import { UserPlus, ArrowLeft, Save } from 'lucide-react';

const departments = [
  { value: 'soprano', label: 'Soprano' },
  { value: 'alto', label: 'Alto' },
  { value: 'tenor', label: 'Tenor' },
  { value: 'bass', label: 'Bass' },
  { value: 'instruments', label: 'Instruments' },
  { value: 'media', label: 'Media/Technical' }
];

export default function AddMember() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    id_number: '',
    phone: '',
    email: '',
    department: '',
    date_joined: new Date().toISOString().split('T')[0]
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.full_name.trim()) newErrors.full_name = 'Full name is required';
    if (!formData.id_number.trim()) newErrors.id_number = 'ID number is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.department) newErrors.department = 'Please select a department';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!validateForm()) {
    toast.error('Please fix the errors below');
    return;
  }

  setLoading(true);
  try {
    const response = await api.post("/members", formData);
    toast.success(`Member registered with number: ${response.data.membership_number}`);
    navigate('/members');
  } catch (error) {
    const message = error.response?.data?.detail || 'Failed to register member';
    toast.error(message);
  } finally {
    setLoading(false);
  }
};


  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6" data-testid="add-member-page">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/members')}
            className="rounded-full"
            data-testid="back-btn"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
              <UserPlus className="w-8 h-8 text-[#F7931E]" />
              Add New Member
            </h1>
            <p className="text-muted-foreground mt-1">
              Register a new choir member
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Member Information</CardTitle>
            <CardDescription>
              Fill in the details below. A membership number will be auto-generated.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="full_name" className={errors.full_name ? 'text-destructive' : ''}>Full Name *</Label>
                  <Input
                    id="full_name"
                    placeholder="Enter full name"
                    value={formData.full_name}
                    onChange={(e) => handleChange('full_name', e.target.value)}
                    className={errors.full_name ? 'border-destructive focus-visible:ring-destructive' : ''}
                    data-testid="fullname-input"
                  />
                  {errors.full_name && <p className="text-sm text-destructive">{errors.full_name}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="id_number" className={errors.id_number ? 'text-destructive' : ''}>ID / Birth Certificate Number *</Label>
                  <Input
                    id="id_number"
                    placeholder="Enter ID number"
                    value={formData.id_number}
                    onChange={(e) => handleChange('id_number', e.target.value)}
                    className={errors.id_number ? 'border-destructive focus-visible:ring-destructive' : ''}
                    data-testid="idnumber-input"
                  />
                  {errors.id_number && <p className="text-sm text-destructive">{errors.id_number}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className={errors.phone ? 'text-destructive' : ''}>Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className={errors.phone ? 'border-destructive focus-visible:ring-destructive' : ''}
                    data-testid="phone-input"
                  />
                  {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className={errors.email ? 'text-destructive' : ''}>Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className={errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}
                    data-testid="email-input"
                  />
                  {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department" className={errors.department ? 'text-destructive' : ''}>Department *</Label>
                  <Select
                    value={formData.department}
                    onValueChange={(value) => handleChange('department', value)}
                  >
                    <SelectTrigger data-testid="department-select" className={errors.department ? 'border-destructive focus:ring-destructive' : ''}>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.value} value={dept.value}>
                          {dept.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.department && <p className="text-sm text-destructive">{errors.department}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date_joined">Date Joined</Label>
                  <Input
                    id="date_joined"
                    type="date"
                    value={formData.date_joined}
                    onChange={(e) => handleChange('date_joined', e.target.value)}
                    data-testid="date-joined-input"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-4 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/members')}
                  className="rounded-full px-6"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-[#F7931E] hover:bg-[#FFD700] text-white hover:text-[#1E3A5F] rounded-full px-6"
                  data-testid="submit-btn"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Registering...
                    </span>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" /> Register Member
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
