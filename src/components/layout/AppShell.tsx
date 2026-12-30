import { useEffect, useState, type ReactNode } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FolderKanban,
  Home,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquare,
  MonitorPlay,
  Settings,
  ShieldAlert,
  Sparkles,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { LeadLogo } from '@/src/components/brand/LeadLogo';
import { Avatar, AvatarFallback, AvatarImage } from '@/src/components/ui/avatar';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/src/components/ui/dropdown-menu';
import { Separator } from '@/src/components/ui/separator';
import { cn } from '@/src/lib/utils';
import {
  canAccessEmployeeWorkspace,
  canUseDualWorkspace,
  isStaffRole,
  ROLE_LABELS,
  type AuthUserProfile,
} from '@/src/shared/types';

export type WorkspaceMode = 'employee' | 'admin';

export type EmployeeRoute =
  | 'home'
  | 'explore'
  | 'knowledge-hub'
  | 'community'
  | 'my-learning'
  | 'ai-companion'
  | 'notifications'
  | 'profile';

export type AdminRoute =
  | 'admin-dashboard'
  | 'user-management'
  | 'content-management'
  | 'module-management'
  | 'community-moderation'
  | 'learning-evaluation'
  | 'activity-monitoring'
  | 'gamification-config'
  | 'notification-management'
  | 'learning-analytics'
  | 'system-settings';

export type AppRoute = EmployeeRoute | AdminRoute;

interface NavItem {
  id: AppRoute;
  label: string;
  icon: typeof Home;
  requiresSystemAdmin?: boolean;
}

export const EMPLOYEE_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore Learning', icon: Compass },
  { id: 'knowledge-hub', label: 'Knowledge Hub', icon: Library },
  { id: 'community', label: 'Learning Community', icon: MessageSquare },
  { id: 'my-learning', label: 'My Learning', icon: BookOpen },
  { id: 'ai-companion', label: 'AI Learning Companion', icon: Sparkles },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: UserIcon },
];

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { id: 'admin-dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
  {
    id: 'user-management',
    label: 'User Management',
    icon: Users,
    requiresSystemAdmin: true,
  },
  { id: 'content-management', label: 'Learning Content Management', icon: FolderKanban },
  { id: 'module-management', label: 'Module Management', icon: BookMarked },
  { id: 'community-moderation', label: 'Community Moderation', icon: ShieldAlert },
  { id: 'learning-evaluation', label: 'Learning Evaluation', icon: ClipboardCheck },
  { id: 'activity-monitoring', label: 'Learning Activity Monitoring', icon: MonitorPlay },
  { id: 'gamification-config', label: 'Gamification Configuration', icon: Award },
  { id: 'notification-management', label: 'Notification Management', icon: Bell },
  { id: 'learning-analytics', label: 'Learning Analytics', icon: BarChart3 },
  {
    id: 'system-settings',
    label: 'System Settings',
    icon: Settings,
    requiresSystemAdmin: true,
  },
];

interface AppShellProps {
  user: AuthUserProfile;
  workspace: WorkspaceMode;
  activeRoute: AppRoute;
  onWorkspaceChange: (mode: WorkspaceMode) => void;
  onRouteChange: (route: AppRoute) => void;
  onSignOut: () => void;
  children: ReactNode;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell({
  user,
  workspace,
  activeRoute,
  onWorkspaceChange,
  onRouteChange,
  onSignOut,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [collapsedTooltip, setCollapsedTooltip] = useState<{
    id: string;
    label: string;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    setCollapsedTooltip(null);
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (!collapsedTooltip) return;
    const hideTooltip = () => setCollapsedTooltip(null);
    window.addEventListener('resize', hideTooltip);
    window.addEventListener('scroll', hideTooltip, true);
    return () => {
      window.removeEventListener('resize', hideTooltip);
      window.removeEventListener('scroll', hideTooltip, true);
    };
  }, [collapsedTooltip]);

  const showCollapsedTooltip = (
    enabled: boolean,
    id: string,
    label: string,
    target: HTMLElement,
  ) => {
    if (!enabled) return;
    const rect = target.getBoundingClientRect();
    setCollapsedTooltip({
      id,
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  };

  const canAccessAdmin = isStaffRole(user.roles);
  const canAccessEmployee = canAccessEmployeeWorkspace(user.roles);
  const canSwitchWorkspace = canUseDualWorkspace(user.roles);
  const isSystemAdmin = user.roles.includes('system_admin');

  const navItems =
    workspace === 'admin' && canAccessAdmin
      ? ADMIN_NAV_ITEMS.filter((item) => !item.requiresSystemAdmin || isSystemAdmin)
      : canAccessEmployee
        ? EMPLOYEE_NAV_ITEMS
        : canAccessAdmin
          ? ADMIN_NAV_ITEMS.filter((item) => !item.requiresSystemAdmin || isSystemAdmin)
          : EMPLOYEE_NAV_ITEMS.filter((item) => item.id === 'profile');

  const activeItemLabel =
    [...EMPLOYEE_NAV_ITEMS, ...ADMIN_NAV_ITEMS].find((i) => i.id === activeRoute)?.label ??
    'Home';

  const handleNavClick = (route: AppRoute) => {
    setCollapsedTooltip(null);
    onRouteChange(route);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col bg-card">
      <div
        className={cn(
          'flex h-16 items-center border-b border-border',
          collapsed ? 'justify-center px-2' : 'justify-between px-5',
        )}
      >
        <LeadLogo compact={collapsed} />
        {!collapsed && (
          <button
            type="button"
            className="lg:hidden rounded-lg p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Workspace switcher shown only when user holds both Employee and staff roles */}
      {canSwitchWorkspace && !collapsed && (
        <div className="px-4 pt-4 space-y-1.5">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Active View · Same Account
          </p>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => {
                onWorkspaceChange('employee');
                setMobileMenuOpen(false);
              }}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer',
                workspace === 'employee'
                  ? 'bg-card text-brand-blue-ink shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Employee
            </button>
            <button
              type="button"
              onClick={() => {
                onWorkspaceChange('admin');
                setMobileMenuOpen(false);
              }}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer',
                workspace === 'admin'
                  ? 'bg-card text-brand-orange-ink shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Admin
            </button>
          </div>
        </div>
      )}

      <nav
        className={cn('flex-1 overflow-y-auto py-4 space-y-1', collapsed ? 'px-2.5' : 'px-3')}
        aria-label="Primary"
      >
        {!collapsed && (
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            {workspace === 'admin' && canAccessAdmin
              ? 'Academy & Admin'
              : 'Learning Workspace'}
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          const tooltipId = `sidebar-tooltip-${item.id}`;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={collapsed ? item.label : undefined}
              aria-describedby={
                collapsed && collapsedTooltip?.id === tooltipId ? tooltipId : undefined
              }
              onClick={() => handleNavClick(item.id)}
              onMouseEnter={(e) =>
                showCollapsedTooltip(collapsed, tooltipId, item.label, e.currentTarget)
              }
              onFocus={(e) =>
                showCollapsedTooltip(collapsed, tooltipId, item.label, e.currentTarget)
              }
              onMouseLeave={() => setCollapsedTooltip(null)}
              onBlur={() => setCollapsedTooltip(null)}
              className={cn(
                'group relative flex w-full items-center rounded-xl text-left text-sm font-medium transition-all duration-150 cursor-pointer',
                collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5',
                isActive
                  ? 'bg-[#11468F]/[0.08] text-[#11468F] font-semibold'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#041562]',
              )}
            >
              {isActive && !collapsed && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#11468F]"
                />
              )}
              <Icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0 transition-colors',
                  isActive
                    ? 'text-[#11468F]'
                    : 'text-slate-500 group-hover:text-[#041562]',
                )}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="hidden lg:flex justify-end px-3 pb-2">
        <button
          type="button"
          onClick={() => {
            setCollapsedTooltip(null);
            setSidebarCollapsed((prev) => !prev);
          }}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-describedby={
            collapsed && collapsedTooltip?.id === 'sidebar-tooltip-toggle'
              ? 'sidebar-tooltip-toggle'
              : undefined
          }
          onMouseEnter={(e) =>
            showCollapsedTooltip(
              collapsed,
              'sidebar-tooltip-toggle',
              'Expand sidebar',
              e.currentTarget,
            )
          }
          onFocus={(e) =>
            showCollapsedTooltip(
              collapsed,
              'sidebar-tooltip-toggle',
              'Expand sidebar',
              e.currentTarget,
            )
          }
          onMouseLeave={() => setCollapsedTooltip(null)}
          onBlur={() => setCollapsedTooltip(null)}
          className={cn(
            'flex items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer h-8',
            collapsed ? 'w-full' : 'px-2.5 gap-1.5 text-xs font-medium',
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>

      <Separator />
      <div className={cn('p-4', collapsed && 'px-2.5 flex justify-center')}>
        <button
          type="button"
          onClick={() => handleNavClick('profile')}
          aria-label={collapsed ? `${user.fullName} (${ROLE_LABELS[user.primaryRole]})` : undefined}
          aria-describedby={
            collapsed && collapsedTooltip?.id === 'sidebar-tooltip-profile'
              ? 'sidebar-tooltip-profile'
              : undefined
          }
          onMouseEnter={(e) =>
            showCollapsedTooltip(
              collapsed,
              'sidebar-tooltip-profile',
              `${user.fullName} · ${ROLE_LABELS[user.primaryRole]}`,
              e.currentTarget,
            )
          }
          onFocus={(e) =>
            showCollapsedTooltip(
              collapsed,
              'sidebar-tooltip-profile',
              `${user.fullName} · ${ROLE_LABELS[user.primaryRole]}`,
              e.currentTarget,
            )
          }
          onMouseLeave={() => setCollapsedTooltip(null)}
          onBlur={() => setCollapsedTooltip(null)}
          className={cn(
            'flex w-full items-center rounded-xl p-1.5 -m-1.5 hover:bg-muted/70 transition-colors text-left cursor-pointer',
            collapsed ? 'justify-center' : 'gap-3',
          )}
        >
          <Avatar className="h-9 w-9 shrink-0">
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
            <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{user.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {ROLE_LABELS[user.primaryRole]}
              </p>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 border-r border-border sticky top-0 h-screen transition-[width] duration-200',
          sidebarCollapsed ? 'w-[76px]' : 'w-[272px]',
        )}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#263238]/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full border-r border-border shadow-xl">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-card/90 backdrop-blur-md border-b border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden -ml-2"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-muted-foreground whitespace-nowrap">
                {workspace === 'admin' && canAccessAdmin ? 'Admin & Academy' : 'Workspace'}
              </span>
              <span className="hidden sm:inline text-muted-foreground/50" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-[15px] font-semibold text-foreground truncate">
                {activeItemLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Badge
              variant={workspace === 'admin' && canAccessAdmin ? 'orange' : 'blue'}
              className="hidden sm:inline-flex"
            >
              {ROLE_LABELS[user.primaryRole]}
            </Badge>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full p-0.5 ring-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue cursor-pointer"
                  aria-label="Account menu"
                >
                  <Avatar className="h-8 w-8">
                    {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
                    <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="font-semibold text-foreground truncate">{user.fullName}</p>
                  <p className="text-xs font-normal text-muted-foreground truncate">
                    {user.email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onRouteChange('profile')}>
                  <UserIcon className="h-4 w-4 text-muted-foreground" />
                  <span>My Profile</span>
                </DropdownMenuItem>
                {canSwitchWorkspace && (
                  <DropdownMenuItem
                    onClick={() =>
                      onWorkspaceChange(workspace === 'admin' ? 'employee' : 'admin')
                    }
                  >
                    <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {workspace === 'admin' ? 'Switch to Employee View' : 'Switch to Admin View'}
                    </span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onSignOut} className="text-destructive focus:bg-[#fef2f2] focus:text-destructive">
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>

      {sidebarCollapsed && collapsedTooltip && (
        <div
          id={collapsedTooltip.id}
          role="tooltip"
          style={{ top: collapsedTooltip.top, left: collapsedTooltip.left }}
          className="hidden lg:block fixed z-[60] -translate-y-1/2 pointer-events-none rounded-lg bg-[#041562] px-2.5 py-1.5 text-xs font-medium text-[#FFFFFF] whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(4,21,98,0.45)]"
        >
          <span
            aria-hidden="true"
            className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-[#041562]"
          />
          <span className="relative">{collapsedTooltip.label}</span>
        </div>
      )}
    </div>
  );
}
