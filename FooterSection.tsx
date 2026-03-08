import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LayoutDashboard, 
  Monitor, 
  History, 
  BarChart3, 
  Megaphone, 
  Users, 
  Settings,
  Shield
} from 'lucide-react';

// Admin Modules
import DashboardSection from './DashboardSection';
import CounterManagement from './CounterManagement';
import TransactionPanel from './TransactionPanel';
import HistorySection from './HistorySection';
import StatisticsSection from './StatisticsSection';
import AnnouncementsSection from './AnnouncementsSection';
import UserManagement from './UserManagement';
import ProfileSettings from './ProfileSettings';

export default function AdminView() {
  const { user, isSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <div className="bg-card border-b border-border">
        <div className="container-umak py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold font-display">Admin Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back, {user?.firstName} {user?.lastName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                {user?.role === 'super_admin' ? (
                  <span className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Super Admin
                  </span>
                ) : (
                  user?.role.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-umak py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Tabs Navigation */}
          <TabsList className="flex flex-wrap justify-start gap-2 h-auto p-2 bg-card rounded-xl">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="counters" className="gap-2">
              <Monitor className="w-4 h-4" />
              <span className="hidden sm:inline">Counters</span>
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2">
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Transactions</span>
            </TabsTrigger>
            <TabsTrigger value="statistics" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Statistics</span>
            </TabsTrigger>
            <TabsTrigger value="announcements" className="gap-2">
              <Megaphone className="w-4 h-4" />
              <span className="hidden sm:inline">Announcements</span>
            </TabsTrigger>
            {isSuperAdmin() && (
              <TabsTrigger value="users" className="gap-2">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Users</span>
              </TabsTrigger>
            )}
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Contents */}
          <TabsContent value="dashboard" className="mt-6">
            <DashboardSection onNavigate={handleNavigate} />
          </TabsContent>

          <TabsContent value="counters" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CounterManagement />
              <TransactionPanel />
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="mt-6">
            <HistorySection />
          </TabsContent>

          <TabsContent value="statistics" className="mt-6">
            <StatisticsSection />
          </TabsContent>

          <TabsContent value="announcements" className="mt-6">
            <AnnouncementsSection />
          </TabsContent>

          {isSuperAdmin() && (
            <TabsContent value="users" className="mt-6">
              <UserManagement />
            </TabsContent>
          )}

          <TabsContent value="settings" className="mt-6">
            <ProfileSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
