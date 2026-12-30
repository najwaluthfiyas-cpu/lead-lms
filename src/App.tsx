import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { LoginPage } from '@/src/components/auth/LoginPage';
import {
  AppShell,
  type AdminRoute,
  type AppRoute,
  type WorkspaceMode,
} from '@/src/components/layout/AppShell';
import {
  AdminDashboardView,
  AdminPlaceholderView,
  GamificationConfigView,
  NotificationManagementView,
  SystemSettingsView,
  UserManagementView,
} from '@/src/components/views/AdminViews';
import {
  EmployeeHomeView,
  ExploreLearningView,
  MyLearningView,
  NotificationsView,
} from '@/src/components/views/EmployeeViews';
import { ModulePlayerView } from '@/src/components/views/ModulePlayerView';
import { ModuleManagementView } from '@/src/components/views/ModuleManagementView';
import { KnowledgeHubView } from '@/src/components/views/KnowledgeHubView';
import { KnowledgeManagementView } from '@/src/components/views/KnowledgeManagementView';
import { LearningCommunityView } from '@/src/components/views/LearningCommunityView';
import { CommunityModerationView } from '@/src/components/views/CommunityModerationView';
import { AiCompanionView } from '@/src/components/views/AiCompanionView';
import { ProfileView } from '@/src/components/views/ProfileView';
import { LeadLogo } from '@/src/components/brand/LeadLogo';
import { ToastProvider } from '@/src/components/ui/toast';
import { auth, authFetch, isDemo, logOut } from '@/src/lib/firebase';
import {
  ADMIN_WORKSPACE_ROUTES,
  canAccessEmployeeWorkspace,
  EMPLOYEE_WORKSPACE_ROUTES,
  isStaffRole,
  SYSTEM_ADMIN_ONLY_ROUTES,
  type AuthUserProfile,
} from '@/src/shared/types';

import { Button } from './components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from './components/ui/dialog';

const Gallery = import.meta.env.MODE === 'demo'
  ? lazy(() => import('./components/views/ComponentGalleryView'))
  : null;

function workspaceStorageKey(userId: number): string {
  return `lead_lms_workspace_pref_v1:${userId}`;
}

interface WorkspacePreference {
  workspace: WorkspaceMode;
  activeRoute: AppRoute;
}

function readWorkspacePreference(userId: number): WorkspacePreference | null {
  try {
    const raw = window.sessionStorage.getItem(workspaceStorageKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WorkspacePreference>;
    if (
      (parsed.workspace === 'employee' || parsed.workspace === 'admin') &&
      typeof parsed.activeRoute === 'string'
    ) {
      return {
        workspace: parsed.workspace,
        activeRoute: parsed.activeRoute as AppRoute,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveWorkspacePreference(userId: number, pref: WorkspacePreference): void {
  try {
    window.sessionStorage.setItem(workspaceStorageKey(userId), JSON.stringify(pref));
  } catch {
    // Ignore storage quota or restricted browser contexts
  }
}

function clearWorkspacePreference(userId: number): void {
  try {
    window.sessionStorage.removeItem(workspaceStorageKey(userId));
  } catch {
    // Ignore storage errors
  }
}

function isAdminRoute(route: string): boolean {
  return (ADMIN_WORKSPACE_ROUTES as readonly string[]).includes(route);
}

function isEmployeeRoute(route: string): boolean {
  return (EMPLOYEE_WORKSPACE_ROUTES as readonly string[]).includes(route);
}

function isSystemAdminOnlyRoute(route: string): boolean {
  return (SYSTEM_ADMIN_ONLY_ROUTES as readonly string[]).includes(route);
}

function resolveAllowedWorkspaceState(
  user: AuthUserProfile,
  preferred: WorkspacePreference | null,
): WorkspacePreference {
  const canAdmin = isStaffRole(user.roles);
  const canEmployee = canAccessEmployeeWorkspace(user.roles);
  const isSysAdmin = user.roles.includes('system_admin');

  if (preferred) {
    if (preferred.workspace === 'admin' && canAdmin) {
      const validRoute =
        preferred.activeRoute === 'profile' ||
        (isAdminRoute(preferred.activeRoute) &&
          (!isSystemAdminOnlyRoute(preferred.activeRoute) || isSysAdmin));
      return {
        workspace: 'admin',
        activeRoute: validRoute ? preferred.activeRoute : 'admin-dashboard',
      };
    }
    if (preferred.workspace === 'employee' && canEmployee) {
      const validRoute =
        preferred.activeRoute === 'profile' || isEmployeeRoute(preferred.activeRoute);
      return {
        workspace: 'employee',
        activeRoute: validRoute ? preferred.activeRoute : 'home',
      };
    }
  }

  // Safe default derived strictly from PostgreSQL roles
  if (canAdmin && !canEmployee) {
    return { workspace: 'admin', activeRoute: 'admin-dashboard' };
  }
  if (canEmployee) {
    return { workspace: 'employee', activeRoute: 'home' };
  }
  return { workspace: 'admin', activeRoute: 'profile' };
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<AuthUserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceMode>('employee');
  const [activeRoute, setActiveRoute] = useState<AppRoute>('home');
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [selectedKnowledgeId, setSelectedKnowledgeId] = useState<number | null>(() => {
    try {
      const raw = new URLSearchParams(window.location.search).get('knowledge');
      const parsed = raw ? Number(raw) : NaN;
      return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  });
  const [selectedCommunityPostId, setSelectedCommunityPostId] = useState<number | null>(() => {
    try {
      const raw = new URLSearchParams(window.location.search).get('community');
      const parsed = raw ? Number(raw) : NaN;
      return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  });

  const fetchBackendProfile = useCallback(async () => {
    setAuthError(null);
    const res = await authFetch('/api/auth/me');
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to verify your account with the backend.');
    }
    const loaded = data.user as AuthUserProfile;
    setProfile(loaded);

    // If user opened a shared Knowledge Hub link (?knowledge=<id>), route directly there if permitted
    const rawKnowledgeParam = new URLSearchParams(window.location.search).get('knowledge');
    const sharedKnowledgeId = rawKnowledgeParam ? Number(rawKnowledgeParam) : NaN;
    if (
      Number.isInteger(sharedKnowledgeId) &&
      sharedKnowledgeId > 0 &&
      canAccessEmployeeWorkspace(loaded.roles)
    ) {
      const next: WorkspacePreference = { workspace: 'employee', activeRoute: 'knowledge-hub' };
      setSelectedKnowledgeId(sharedKnowledgeId);
      setWorkspace(next.workspace);
      setActiveRoute(next.activeRoute);
      saveWorkspacePreference(loaded.id, next);
      return;
    }

    // If user opened a shared Learning Community link (?community=<postId>), route directly there if permitted
    const rawCommunityParam = new URLSearchParams(window.location.search).get('community');
    const sharedCommunityPostId = rawCommunityParam ? Number(rawCommunityParam) : NaN;
    if (
      Number.isInteger(sharedCommunityPostId) &&
      sharedCommunityPostId > 0 &&
      canAccessEmployeeWorkspace(loaded.roles)
    ) {
      const next: WorkspacePreference = { workspace: 'employee', activeRoute: 'community' };
      setSelectedCommunityPostId(sharedCommunityPostId);
      setWorkspace(next.workspace);
      setActiveRoute(next.activeRoute);
      saveWorkspacePreference(loaded.id, next);
      return;
    }

    // Restore UI-only workspace view preference, ALWAYS re-validated against DB roles
    const stored = isDemo ? { workspace: 'employee', activeRoute: 'home' } as const : readWorkspacePreference(loaded.id);
    const resolved = resolveAllowedWorkspaceState(loaded, stored);
    setWorkspace(resolved.workspace);
    setActiveRoute(resolved.activeRoute);
    saveWorkspacePreference(loaded.id, resolved);
  }, []);

  useEffect(() => {
    if (!auth) {
      fetchBackendProfile()
        .catch(err => setAuthError(String(err)))
        .finally(() => setAuthReady(true));
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        await fetchBackendProfile();
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to load user profile.');
        setProfile(null);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, [fetchBackendProfile]);

  const handleWorkspaceChange = (mode: WorkspaceMode) => {
    if (!profile) return;
    if (mode === 'admin' && !isStaffRole(profile.roles)) {
      return;
    }
    if (mode === 'employee' && !canAccessEmployeeWorkspace(profile.roles)) {
      return;
    }
    const nextRoute: AppRoute = mode === 'admin' ? 'admin-dashboard' : 'home';
    setSelectedModuleId(null);
    setWorkspace(mode);
    setActiveRoute(nextRoute);
    saveWorkspacePreference(profile.id, { workspace: mode, activeRoute: nextRoute });
  };

  const handleRouteChange = (route: AppRoute) => {
    if (!profile) return;
    setSelectedModuleId(null);
    if (route !== 'knowledge-hub') {
      setSelectedKnowledgeId(null);
    }
    if (route !== 'community') {
      setSelectedCommunityPostId(null);
    }

    if (route === 'profile') {
      setActiveRoute('profile');
      saveWorkspacePreference(profile.id, { workspace, activeRoute: 'profile' });
      return;
    }

    if (isAdminRoute(route)) {
      if (!isStaffRole(profile.roles)) {
        return;
      }
      if (isSystemAdminOnlyRoute(route) && !profile.roles.includes('system_admin')) {
        return;
      }
      setWorkspace('admin');
      setActiveRoute(route);
      saveWorkspacePreference(profile.id, { workspace: 'admin', activeRoute: route });
      return;
    }

    if (isEmployeeRoute(route)) {
      if (!canAccessEmployeeWorkspace(profile.roles)) {
        return;
      }
      setWorkspace('employee');
      setActiveRoute(route);
      saveWorkspacePreference(profile.id, { workspace: 'employee', activeRoute: route });
    }
  };

  const handleSignOut = async () => {
    if (profile) {
      clearWorkspacePreference(profile.id);
    }
    if (isDemo) return handleWorkspaceChange('employee');
    await logOut();
    setProfile(null);
    setSelectedModuleId(null);
    setWorkspace('employee');
    setActiveRoute('home');
  };

  if (!authReady) {
    return (
      <ToastProvider>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
          <LeadLogo />
          <p className="text-sm text-muted-foreground">Verifying session...</p>
        </div>
      </ToastProvider>
    );
  }

  if (!profile) {
    return (
      <ToastProvider>
        {isDemo ? <p role="alert">{authError}</p> : <LoginPage externalError={authError} />}
      </ToastProvider>
    );
  }

  const renderContent = () => {
    if (activeRoute === 'profile') {
      return <ProfileView user={profile} onUserUpdated={setProfile} />;
    }

    const canAdmin = isStaffRole(profile.roles);
    const canEmployee = canAccessEmployeeWorkspace(profile.roles);

    if (workspace === 'admin' && canAdmin) {
      switch (activeRoute as AdminRoute) {
        case 'admin-dashboard':
          return <AdminDashboardView currentUser={profile} onNavigate={handleRouteChange} />;
        case 'user-management':
          return profile.roles.includes('system_admin') ? (
            <UserManagementView currentUser={profile} />
          ) : (
            <AdminDashboardView currentUser={profile} onNavigate={handleRouteChange} />
          );
        case 'gamification-config':
          return <GamificationConfigView />;
        case 'notification-management':
          return <NotificationManagementView />;
        case 'system-settings':
          return profile.roles.includes('system_admin') ? (
            <SystemSettingsView />
          ) : (
            <AdminDashboardView currentUser={profile} onNavigate={handleRouteChange} />
          );
        case 'module-management':
          return <ModuleManagementView />;
        case 'content-management':
          return <KnowledgeManagementView />;
        case 'community-moderation':
          return <CommunityModerationView />;
        case 'learning-evaluation':
        case 'activity-monitoring':
        case 'learning-analytics':
          return (
            <AdminPlaceholderView
              route={
                activeRoute as Exclude<
                  AdminRoute,
                  | 'admin-dashboard'
                  | 'user-management'
                  | 'gamification-config'
                  | 'notification-management'
                  | 'system-settings'
                  | 'community-moderation'
                >
              }
            />
          );
        default:
          return <AdminDashboardView currentUser={profile} onNavigate={handleRouteChange} />;
      }
    }

    if (canEmployee) {
      if (selectedModuleId !== null) {
        return (
          <ModulePlayerView
            moduleId={selectedModuleId}
            onBack={() => setSelectedModuleId(null)}
          />
        );
      }
      switch (activeRoute) {
        case 'home':
          return (
            <EmployeeHomeView
              user={profile}
              onNavigate={handleRouteChange}
              onOpenModule={(id) => setSelectedModuleId(id)}
              onOpenKnowledgeResource={(resourceId) => {
                setSelectedKnowledgeId(resourceId);
                handleRouteChange('knowledge-hub');
              }}
            />
          );
        case 'explore':
          return (
            <ExploreLearningView
              onOpenModule={(id) => setSelectedModuleId(id)}
              onCreateModule={
                canAdmin ? () => handleRouteChange('module-management') : undefined
              }
            />
          );
        case 'my-learning':
          return (
            <MyLearningView
              onOpenModule={(id) => setSelectedModuleId(id)}
              onOpenKnowledgeResource={(resourceId) => {
                setSelectedKnowledgeId(resourceId);
                handleRouteChange('knowledge-hub');
              }}
              onNavigate={handleRouteChange}
            />
          );
        case 'notifications':
          return <NotificationsView onOpenModule={(id) => setSelectedModuleId(id)} />;
        case 'knowledge-hub':
          return (
            <KnowledgeHubView
              initialResourceId={selectedKnowledgeId}
              onClearInitialResource={() => setSelectedKnowledgeId(null)}
              onOpenModule={(id) => setSelectedModuleId(id)}
              onManageContent={
                canAdmin ? () => handleRouteChange('content-management') : undefined
              }
            />
          );
        case 'community':
          return (
            <LearningCommunityView
              initialPostId={selectedCommunityPostId}
              onClearInitialPost={() => setSelectedCommunityPostId(null)}
              onOpenKnowledgeResource={(resourceId) => {
                setSelectedKnowledgeId(resourceId);
                handleRouteChange('knowledge-hub');
              }}
              onOpenModule={(id) => setSelectedModuleId(id)}
            />
          );
        case 'ai-companion':
          return (
            <AiCompanionView
              onOpenModule={(id) => setSelectedModuleId(id)}
              onOpenKnowledgeResource={(resourceId) => {
                setSelectedKnowledgeId(resourceId);
                handleRouteChange('knowledge-hub');
              }}
              onOpenProfile={() => handleRouteChange('profile')}
            />
          );
        default:
          return (
            <EmployeeHomeView
              user={profile}
              onNavigate={handleRouteChange}
              onOpenModule={(id) => setSelectedModuleId(id)}
              onOpenKnowledgeResource={(resourceId) => {
                setSelectedKnowledgeId(resourceId);
                handleRouteChange('knowledge-hub');
              }}
            />
          );
      }
    }

    // Fallback for staff accounts without employee role
    if (canAdmin) {
      return <AdminDashboardView currentUser={profile} onNavigate={handleRouteChange} />;
    }

    return <ProfileView user={profile} onUserUpdated={setProfile} />;
  };

  return (
    <ToastProvider>
      {isDemo && Gallery && (
        <div className="fixed bottom-2 right-2 z-50 flex items-center gap-1 rounded-lg bg-primary p-1 text-xs text-primary-foreground shadow">
          <label className="flex items-center gap-2 pl-2">
            Mode contoh
            <select className="h-11 rounded-md bg-card px-1 text-primary" value={workspace}
              onChange={event => handleWorkspaceChange(event.target.value as WorkspaceMode)}>
              <option value="employee">Karyawan</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <Dialog>
            <DialogTrigger asChild><Button variant="secondary" size="sm">Komponen</Button></DialogTrigger>
            <DialogContent className="block h-dvh w-full max-w-none overflow-y-auto rounded-none border-0 bg-background p-0 font-sans [&>button]:size-11 [&>button]:grid [&>button]:place-items-center">
              <div className="mx-auto max-w-6xl px-4 pb-24 pt-4 sm:px-8">
                <DialogClose asChild><Button variant="outline">Kembali</Button></DialogClose>
                <DialogTitle className="mt-8 text-[28px] leading-tight text-primary">Komponen</DialogTitle>
                <DialogDescription className="mb-8 mt-2">Coba tampilan materi tanpa mengubah progres belajarmu.</DialogDescription>
                <Suspense fallback={<p role="status">Memuat komponen…</p>}><Gallery /></Suspense>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}
      <AppShell
        user={profile}
        workspace={workspace}
        activeRoute={activeRoute}
        onWorkspaceChange={handleWorkspaceChange}
        onRouteChange={handleRouteChange}
        onSignOut={handleSignOut}
      >
        {renderContent()}
      </AppShell>
    </ToastProvider>
  );
}
