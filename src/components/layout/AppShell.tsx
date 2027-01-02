import { allowsDemoRoute } from '../../lib/demoAdmin';
import { NotificationPanel } from './NotificationPanel';
import { MenuSearch } from './MenuSearch';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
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
} from 'lucide-react';
import { LeadLogo } from '@/src/components/brand/LeadLogo';
import { Avatar, AvatarFallback, AvatarImage } from '@/src/components/ui/avatar';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '../ui/dialog';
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
  | 'employee-registry'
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

export interface NavItem {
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
  { id: 'employee-registry', label: 'Employee Registry', icon: Users },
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
  onOpenModule: (id: number) => void;
  onSignOut: () => void;
  demoControls?: ReactNode;
  children: ReactNode;
}

function getInitials(name: string): string {
  const parts = name.replace(/\s*\(Sample\)$/, '').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell({
  user,
  workspace,
  activeRoute,
  onWorkspaceChange,
  onRouteChange,
  onOpenModule,
  onSignOut,
  demoControls,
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

  const adminItems = ADMIN_NAV_ITEMS.filter(item =>
    (item.id !== 'employee-registry' || user.primaryRole === 'learning_academy') &&
    (!item.requiresSystemAdmin || isSystemAdmin) && allowsDemoRoute(user.primaryRole, item.id));
  const navItems =
    workspace === 'admin' && canAccessAdmin
      ? adminItems
      : canAccessEmployee
        ? EMPLOYEE_NAV_ITEMS
        : canAccessAdmin
          ? adminItems
          : EMPLOYEE_NAV_ITEMS.filter((item) => item.id === 'profile');

  const employeeView = workspace === 'employee' && canAccessEmployee;
  const bottomLabels = { home: 'Home', explore: 'Explore', 'knowledge-hub': 'Knowledge',
    community: 'Community', 'my-learning': 'My Learning' } as const;
  const bottomItems = navItems.filter((item): item is NavItem & { id: keyof typeof bottomLabels } =>
    Object.hasOwn(bottomLabels, item.id));

  useEffect(() => {
    const desktop = matchMedia('(min-width: 64rem)');
    const dismiss = () => setMobileMenuOpen(false);
    desktop.addEventListener('change', dismiss);
    return () => desktop.removeEventListener('change', dismiss);
  }, []);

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
      </div>

      {/* Workspace switcher shown only when user holds both Employee and staff roles */}
      {canSwitchWorkspace && !collapsed && (
        <div className="px-4 pt-4 space-y-1.5">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => {
                onWorkspaceChange('employee');
                setMobileMenuOpen(false);
              }}
              className={cn(
                'min-h-11 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer',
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
                'min-h-11 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer',
                workspace === 'admin'
                  ? 'bg-card text-accent shadow-xs'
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
        aria-label="Main navigation"
      >
        {!collapsed && (
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {workspace === 'admin' && canAccessAdmin
              ? 'Academy & Admin'
              : 'Learning'}
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          const tooltipId = `sidebar-tooltip-${item.id}`;
          return (
            <Fragment key={item.id}>
              {item.id === 'notifications' && !collapsed && (
                <p className="px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Account</p>
              )}
              <button
                aria-current={isActive ? 'page' : undefined}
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
                  'group relative flex min-h-11 w-full focus-visible:ring-2 focus-visible:ring-ring items-center rounded-xl text-left text-sm font-medium transition-all duration-150 cursor-pointer',
                  collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5',
                  isActive
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-primary',
                )}
              >
                <Icon
                  className={cn(
                    'h-[18px] w-[18px] shrink-0 transition-colors',
                    isActive
                      ? 'text-primary-foreground'
                      : 'text-muted-foreground group-hover:text-primary',
                  )}
                />
                {!collapsed && <span className="leading-5">{item.label}</span>}
              </button>
            </Fragment>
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
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          aria-describedby={
            collapsed && collapsedTooltip?.id === 'sidebar-tooltip-toggle'
              ? 'sidebar-tooltip-toggle'
              : undefined
          }
          onMouseEnter={(e) =>
            showCollapsedTooltip(
              collapsed,
              'sidebar-tooltip-toggle',
              'Expand menu',
              e.currentTarget,
            )
          }
          onFocus={(e) =>
            showCollapsedTooltip(
              collapsed,
              'sidebar-tooltip-toggle',
              'Expand menu',
              e.currentTarget,
            )
          }
          onMouseLeave={() => setCollapsedTooltip(null)}
          onBlur={() => setCollapsedTooltip(null)}
          className={cn(
            'flex items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer h-11 min-w-11',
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
          sidebarCollapsed ? 'w-[72px]' : 'w-[256px]',
        )}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="@container sticky top-0 z-30 min-h-16 bg-card border-b px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {workspace === 'admin' && (
              <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open admin menu">
                    <Menu className="size-5" />
                  </Button>
                </DialogTrigger>
                <DialogContent aria-describedby={undefined} className="block left-0 top-0 h-dvh w-80 max-w-[90vw] translate-x-0 translate-y-0 rounded-none p-0 [&>button]:size-11 [&>button]:grid [&>button]:place-items-center [&>button]:top-2">
                  <DialogTitle className="sr-only">Admin menu</DialogTitle>
                  {renderSidebarContent(false)}
                </DialogContent>
              </Dialog>
            )}
            {employeeView && <span className="sm:hidden @max-[16rem]:hidden"><LeadLogo compact /></span>}
            <h1 className="@max-[13rem]:sr-only py-2 font-display text-sm sm:text-lg font-bold text-primary leading-tight">
              {activeItemLabel}
            </h1>
          </div>

          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <MenuSearch onOpenModule={employeeView ? onOpenModule : undefined} items={navItems} onSelect={handleNavClick} />
            {employeeView && <NotificationPanel onOpenModule={onOpenModule}
              onOpenAll={() => handleNavClick('notifications')} />}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex size-11 items-center justify-center gap-2 rounded-full p-0.5 ring-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue cursor-pointer"
                  aria-label="Profile menu"
                >
                  <Avatar className="h-8 w-8">
                    {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
                    <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 max-h-[80dvh] overflow-y-auto [&_[role=menuitem]]:min-h-11">
                <DropdownMenuLabel>
                  <p className="font-semibold text-foreground truncate">{user.fullName}</p>
                  <p className="text-xs font-normal text-muted-foreground truncate">
                    {user.email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {employeeView && navItems.filter(item => item.id !== 'profile' && !(item.id in bottomLabels)).map(item => (
                  <DropdownMenuItem className="lg:hidden" key={item.id} onClick={() => handleNavClick(item.id)}>
                    <item.icon className="size-4" />{item.label}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem onClick={() => handleNavClick('profile')}>
                  <UserIcon className="h-4 w-4 text-muted-foreground" />
                  <span>Profile</span>
                </DropdownMenuItem>
                {canSwitchWorkspace && (
                  <DropdownMenuItem
                    onClick={() =>
                      onWorkspaceChange(workspace === 'admin' ? 'employee' : 'admin')
                    }
                  >
                    <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {workspace === 'admin' ? 'Switch to Employee' : 'Switch to Admin'}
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

        {demoControls}
        <main className={cn('flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6',
          employeeView && 'pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-8')}>
          {children}
        </main>
        {employeeView && (
          <nav aria-label="Bottom navigation" className="@container fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] lg:hidden">
            {bottomItems.map(({ id, icon: Icon }) => (
              <button key={id} aria-current={activeRoute === id ? 'page' : undefined}
                onClick={() => handleNavClick(id)}
                className="flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors duration-150 aria-[current=page]:text-primary aria-[current=page]:font-bold focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                <span className={cn('grid h-7 w-12 max-w-full place-items-center rounded-full',
                  activeRoute === id && 'bg-primary text-primary-foreground')}><Icon className="size-5" /></span>
                <span className="@max-[18rem]:sr-only">{bottomLabels[id]}</span>
              </button>
            ))}
          </nav>
        )}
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
