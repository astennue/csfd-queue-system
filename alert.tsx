import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

// Views
import PublicView from '@/modules/user/PublicView';
import AdminView from '@/modules/admin/AdminView';
import MonitoringView from '@/modules/monitoring/MonitoringView';
import LoginModal from '@/modules/auth/LoginModal';

// Components
import { Button } from '@/components/ui/button';
import { 
  Monitor, 
  LayoutDashboard, 
  Users, 
  Moon, 
  Sun,
  LogOut,
  User,
  GraduationCap
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { getInitials } from '@/data/mockData';

type ViewMode = 'public' | 'admin' | 'monitoring';

// UMak Logo Component
function UmakLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: { icon: 'w-8 h-8', text: 'text-sm', sub: 'text-[10px]' },
    md: { icon: 'w-10 h-10', text: 'text-base', sub: 'text-xs' },
    lg: { icon: 'w-12 h-12', text: 'text-lg', sub: 'text-xs' },
  };
  
  return (
    <div className="flex items-center gap-3">
      <div className={`${sizes[size].icon} rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg`}>
        <GraduationCap className="text-white" size={size === 'sm' ? 18 : size === 'md' ? 22 : 26} />
      </div>
      <div className="hidden sm:block">
        <h1 className={`font-display ${sizes[size].text} leading-tight tracking-wide`}>CSFD</h1>
        <p className={`${sizes[size].sub} text-muted-foreground font-body`}>University of Makati</p>
      </div>
    </div>
  );
}

export default function MainRouter() {
  const [currentView, setCurrentView] = useState<ViewMode>('public');
  const [showLogin, setShowLogin] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + numbers for view switching
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case '1':
            setCurrentView('public');
            break;
          case '2':
            if (isAuthenticated) setCurrentView('admin');
            break;
          case '3':
            setCurrentView('monitoring');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    setCurrentView('public');
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border">
        <div className="container-umak">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <UmakLogo size="md" />

            {/* Navigation Links */}
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                variant={currentView === 'public' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentView('public')}
                className="gap-2"
              >
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Queue</span>
              </Button>
              
              <Button
                variant={currentView === 'monitoring' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentView('monitoring')}
                className="gap-2"
              >
                <Monitor className="w-4 h-4" />
                <span className="hidden sm:inline">Display</span>
              </Button>
              
              {isAuthenticated ? (
                <Button
                  variant={currentView === 'admin' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setCurrentView('admin')}
                  className="gap-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline">Admin</span>
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowLogin(true)}
                  className="gap-2"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Login</span>
                </Button>
              )}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="rounded-full"
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </Button>

              {/* User Menu */}
              {isAuthenticated && user && (
                <div className="flex items-center gap-2">
                  <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary">
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                      <span className="text-white text-xs font-medium">
                        {getInitials(user.firstName, user.lastName)}
                      </span>
                    </div>
                    <span className="text-sm font-medium">
                      {user.firstName}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    className="rounded-full text-destructive hover:text-destructive"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-16">
        {currentView === 'public' && <PublicView />}
        {currentView === 'admin' && isAuthenticated && <AdminView />}
        {currentView === 'monitoring' && <MonitoringView />}
      </main>

      {/* Login Modal */}
      <LoginModal 
        isOpen={showLogin} 
        onClose={() => setShowLogin(false)} 
        onLoginSuccess={() => {
          setShowLogin(false);
          setCurrentView('admin');
        }}
      />
    </div>
  );
}
