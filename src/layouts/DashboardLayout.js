import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { ScrollArea } from '../components/ui/scroll-area';
import { Separator } from '../components/ui/separator';
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  Package,
  Bell,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Monitor,
  Music,
  ChevronRight,
  Building2,
  ClipboardCheck,
  Wallet,
  HandCoins,
  Shield
} from 'lucide-react';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_choir-manager/artifacts/opi10nbe_logo.png';

const roleLabels = {
  super_admin: 'Super Administrator',
  chairperson: 'Chairperson',
  secretary: 'Secretary',
  disciplinary: 'Disciplinary Committee',
  treasurer: 'Treasurer',
  inventory_officer: 'Inventory Officer',
  department_head: 'Department Head',
  member: 'Member'
};

const NavItem = ({ to, icon: Icon, label, isActive, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
      isActive
        ? 'bg-white/10 text-white'
        : 'text-white/70 hover:bg-white/5 hover:text-white'
    }`}
    data-testid={`nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <Icon className={`w-5 h-5 ${isActive ? 'text-[#F7931E]' : 'group-hover:text-[#F7931E]'}`} />
    <span className="font-medium">{label}</span>
    {isActive && <ChevronRight className="w-4 h-4 ml-auto text-[#F7931E]" />}
  </Link>
);

export const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const themeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const ThemeIcon = themeIcon;

  // All navigation items visible to everyone for smooth operations
  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', show: true },
    { to: '/members', icon: Users, label: 'Members', show: true },
    { to: '/attendance', icon: ClipboardCheck, label: 'Attendance', show: true },
    { to: '/treasury', icon: Wallet, label: 'Treasury', show: true },
    { to: '/contributions', icon: HandCoins, label: 'Contributions', show: true },
    { to: '/disciplinary', icon: AlertTriangle, label: 'Disciplinary', show: true },
    { to: '/inventory', icon: Package, label: 'Inventory', show: true },
    { to: '/notices', icon: Bell, label: 'Notice Board', show: true },
    { to: '/documents', icon: FileText, label: 'Documents', show: true },
    { to: '/users', icon: Building2, label: 'User Management', show: true },
    { to: '/admin', icon: Shield, label: 'Admin Panel', show: user?.role === 'super_admin' },
  ].filter(item => item.show);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-[#1E3A5F] transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        data-testid="sidebar"
      >
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="BFCMS Logo" className="w-12 h-12 object-contain" />
              <div className="flex-1">
                <h1 className="text-white font-serif text-lg font-bold leading-tight">BFCMS</h1>
                <p className="text-white/60 text-xs">Choir Management</p>
              </div>
              <button
                onClick={closeSidebar}
                className="lg:hidden text-white/70 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 py-4 px-3">
            <nav className="space-y-1">
              {navItems.map((item) => (
                <NavItem
                  key={item.to}
                  to={item.to}
                  icon={item.icon}
                  label={item.label}
                  isActive={location.pathname === item.to || location.pathname.startsWith(item.to + '/')}
                  onClick={closeSidebar}
                />
              ))}
            </nav>
          </ScrollArea>

          {/* User Section */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white/5">
              <Avatar className="h-10 w-10 border-2 border-[#F7931E]">
                <AvatarFallback className="bg-[#F7931E] text-white font-semibold">
                  {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{user?.full_name}</p>
                <p className="text-white/50 text-xs truncate">{roleLabels[user?.role] || user?.role}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 text-foreground hover:bg-muted rounded-lg"
                data-testid="mobile-menu-button"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-[#F7931E]" />
                <span className="font-serif text-lg font-semibold hidden sm:inline">
                  Thee Blossom Family
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" data-testid="theme-toggle">
                    <ThemeIcon className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setTheme('light')}>
                    <Sun className="w-4 h-4 mr-2" /> Light
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTheme('dark')}>
                    <Moon className="w-4 h-4 mr-2" /> Dark
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTheme('system')}>
                    <Monitor className="w-4 h-4 mr-2" /> System
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="rounded-full gap-2 px-2" data-testid="user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-[#1E3A5F] text-white text-sm">
                        {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline text-sm font-medium">{user?.full_name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span>{user?.full_name}</span>
                      <span className="text-xs text-muted-foreground">{user?.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <Settings className="w-4 h-4 mr-2" /> Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive" data-testid="logout-button">
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
