import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import {
  Users,
  AlertTriangle,
  Package,
  Bell,
  FileText,
  Music,
  TrendingUp,
  Plus,
  ArrowRight,
  Calendar
} from 'lucide-react';

const API_URL = (process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app") + '/api';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1759874685095-8378bf6e7f57?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHw0fHxjaG9pciUyMHNpbmdpbmclMjBwZXJmb3JtYW5jZXxlbnwwfHx8fDE3NjY5MjIwNzh8MA&ixlib=rb-4.1.0&q=85';

const departmentColors = {
  soprano: 'bg-pink-500',
  alto: 'bg-purple-500',
  tenor: 'bg-blue-500',
  bass: 'bg-green-500',
  instruments: 'bg-amber-500',
  media: 'bg-cyan-500'
};

const departmentLabels = {
  soprano: 'Soprano',
  alto: 'Alto',
  tenor: 'Tenor',
  bass: 'Bass',
  instruments: 'Instruments',
  media: 'Media/Technical'
};

const StatCard = ({ title, value, icon: Icon, color, link, linkText }) => (
  <Card className="card-hover overflow-hidden" data-testid={`stat-${title.toLowerCase().replace(/\s+/g, '-')}`}>
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-3xl font-bold mt-2 font-serif">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      {link && (
        <Link to={link} className="inline-flex items-center gap-1 text-sm text-[#F7931E] hover:text-[#FFD700] mt-4 font-medium transition-colors">
          {linkText} <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const { user, canManageMembers } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentNotices, setRecentNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, noticesRes] = await Promise.all([
        axios.get(`${API_URL}/dashboard/stats`),
        axios.get(`${API_URL}/notices`)
      ]);
      setStats(statsRes.data);
      setRecentNotices(noticesRes.data.slice(0, 3));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalDepartmentMembers = stats ? Object.values(stats.departments).reduce((a, b) => a + b, 0) : 0;

  return (
    <DashboardLayout>
      <div className="space-y-8" data-testid="dashboard-page">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E3A5F] to-[#2B4F7F]">
          <div className="absolute inset-0 opacity-20">
            <img src={HERO_IMAGE} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10 p-8 md:p-12">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <p className="text-white/70 text-sm font-medium mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
                <h1 className="font-serif text-3xl md:text-4xl font-bold text-white mb-2">
                  Welcome back, {user?.full_name?.split(' ')[0]}!
                </h1>
                <p className="text-white/80 text-lg">
                  Here's what's happening in Thee Blossom Family today.
                </p>
              </div>
              {canManageMembers() && (
                <Link to="/members/add">
                  <Button className="bg-[#F7931E] hover:bg-[#FFD700] text-white hover:text-[#1E3A5F] rounded-full px-6" data-testid="add-member-btn">
                    <Plus className="w-5 h-5 mr-2" /> Add New Member
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Members"
            value={loading ? '—' : stats?.total_members || 0}
            icon={Users}
            color="bg-[#1E3A5F]"
            link="/members"
            linkText="View all members"
          />
          <StatCard
            title="Active Members"
            value={loading ? '—' : stats?.active_members || 0}
            icon={TrendingUp}
            color="bg-green-600"
          />
          <StatCard
            title="Pending Cases"
            value={loading ? '—' : stats?.pending_cases || 0}
            icon={AlertTriangle}
            color={stats?.pending_cases > 0 ? 'bg-amber-500' : 'bg-slate-500'}
            link="/disciplinary"
            linkText="View cases"
          />
          <StatCard
            title="Inventory Items"
            value={loading ? '—' : stats?.total_inventory || 0}
            icon={Package}
            color="bg-[#F7931E]"
            link="/inventory"
            linkText="Manage inventory"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Department Distribution */}
          <Card className="lg:col-span-2 card-hover" data-testid="department-distribution">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <Music className="w-5 h-5 text-[#F7931E]" />
                Department Distribution
              </CardTitle>
              <CardDescription>Active members across all departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats && Object.entries(stats.departments).map(([dept, count]) => {
                  const percentage = totalDepartmentMembers > 0 ? (count / totalDepartmentMembers) * 100 : 0;
                  return (
                    <div key={dept} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{departmentLabels[dept]}</span>
                        <span className="text-muted-foreground">{count} members</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full ${departmentColors[dept]} transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {(!stats || totalDepartmentMembers === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No members registered yet</p>
                    {canManageMembers() && (
                      <Link to="/members/add">
                        <Button variant="outline" className="mt-4">
                          <Plus className="w-4 h-4 mr-2" /> Add First Member
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Notices */}
          <Card className="card-hover" data-testid="recent-notices">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#F7931E]" />
                Recent Notices
              </CardTitle>
              <CardDescription>Latest announcements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentNotices.length > 0 ? (
                  recentNotices.map((notice, index) => (
                    <div
                      key={notice.id}
                      className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <h4 className="font-medium text-sm line-clamp-1">{notice.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {notice.content}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notice.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No notices yet</p>
                  </div>
                )}
                <Link to="/notices">
                  <Button variant="outline" className="w-full rounded-full">
                    View All Notices <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="card-hover" data-testid="quick-actions">
          <CardHeader>
            <CardTitle className="font-serif">Quick Actions</CardTitle>
            <CardDescription>Common tasks at your fingertips</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link to="/members">
                <Button variant="outline" className="w-full h-20 flex-col gap-2 rounded-xl hover:border-[#F7931E] hover:text-[#F7931E]">
                  <Users className="w-6 h-6" />
                  <span className="text-xs">View Members</span>
                </Button>
              </Link>
              <Link to="/notices">
                <Button variant="outline" className="w-full h-20 flex-col gap-2 rounded-xl hover:border-[#F7931E] hover:text-[#F7931E]">
                  <Bell className="w-6 h-6" />
                  <span className="text-xs">Notice Board</span>
                </Button>
              </Link>
              <Link to="/inventory">
                <Button variant="outline" className="w-full h-20 flex-col gap-2 rounded-xl hover:border-[#F7931E] hover:text-[#F7931E]">
                  <Package className="w-6 h-6" />
                  <span className="text-xs">Inventory</span>
                </Button>
              </Link>
              <Link to="/documents">
                <Button variant="outline" className="w-full h-20 flex-col gap-2 rounded-xl hover:border-[#F7931E] hover:text-[#F7931E]">
                  <FileText className="w-6 h-6" />
                  <span className="text-xs">Documents</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
