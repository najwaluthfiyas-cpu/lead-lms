import { RoomDraft } from './lib/roomDraft';
import { allowsDemoRoute, selectDemoRole } from './lib/demoAdmin';
import { ExampleProvider } from './components/ai/Examples';
import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { LoginPage } from '@/src/components/auth/LoginPage';
import {
  AppShell,
  type AdminRoute,
  type AppRoute,
  type WorkspaceMode,
} from '@/src/components/layout/AppShell';
import { defaults, withExplore } from '@/src/lib/exploreUrl';
import { demoLearner, selectDemoLearner, type DemoLearner } from '@/src/lib/demoLearner';
import { LeadLogo } from '@/src/components/brand/LeadLogo';
import { ToastProvider } from '@/src/components/ui/toast';
import { auth, authFetch, isDemo, logOut, onAccessDenied } from '@/src/lib/firebase';
import {
  ADMIN_WORKSPACE_ROUTES,
  canAccessEmployeeWorkspace,
  EMPLOYEE_WORKSPACE_ROUTES,
  isStaffRole,
  SYSTEM_ADMIN_ONLY_ROUTES,
  ROLE_LABELS,
  type RoleCode,
  type AuthUserProfile,
  type AccessCode,
} from '@/src/shared/types';
import { EmptyState, ErrorState } from './components/ui/feedback';
import { BarChart3 } from 'lucide-react';
import { Button } from './components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from './components/ui/dialog';

const AdminDashboardView = lazy(() => import('@/src/components/views/AdminViews').then(m => ({ default: m.AdminDashboardView })));
const GamificationConfigView = lazy(() => import('@/src/components/views/AdminViews').then(m => ({ default: m.GamificationConfigView })));
const NotificationManagementView = lazy(() => import('@/src/components/views/AdminViews').then(m => ({ default: m.NotificationManagementView })));
const SystemSettingsView = lazy(() => import('@/src/components/views/AdminViews').then(m => ({ default: m.SystemSettingsView })));
const PeopleView = lazy(() => import('./components/admin/PeopleView'));
const MyLearningView = lazy(() => import('@/src/components/views/MyLearningView').then(m => ({ default: m.MyLearningView })));
const NotificationsView = lazy(() => import('@/src/components/views/EmployeeViews').then(m => ({ default: m.NotificationsView })));
const ExploreLearningView = lazy(() => import('@/src/components/views/ExploreLearningView').then(m => ({ default: m.ExploreLearningView })));
const EmployeeHomeView = lazy(() => import('@/src/components/views/EmployeeHomeView').then(m => ({ default: m.EmployeeHomeView })));
const ModulePlayerView = lazy(() => import('@/src/components/views/ModulePlayerView').then(m => ({ default: m.ModulePlayerView })));
const ModuleManagementView = lazy(() => import('@/src/components/views/ModuleManagementView').then(m => ({ default: m.ModuleManagementView })));
const KnowledgeHubView = lazy(() => import('@/src/components/views/KnowledgeHubView').then(m => ({ default: m.KnowledgeHubView })));
const KnowledgeManagementView = lazy(() => import('@/src/components/views/KnowledgeManagementView').then(m => ({ default: m.KnowledgeManagementView })));
const LearningCommunityView = lazy(() => import('@/src/components/views/LearningCommunityView').then(m => ({ default: m.LearningCommunityView })));
const CommunityModerationView = lazy(() => import('@/src/components/views/CommunityModerationView').then(m => ({ default: m.CommunityModerationView })));
const AiCompanionView = lazy(() => import('@/src/components/views/AiCompanionView').then(m => ({ default: m.AiCompanionView })));
const ProfileView = lazy(() => import('@/src/components/views/ProfileView').then(m => ({ default: m.ProfileView })));

const SampleAdmin = import.meta.env.MODE === 'demo'
  ? lazy(() => import('./components/admin/SampleAdmin')) : null;

const Galleries = import.meta.env.MODE === 'demo'
  ? [
      { name: 'Components', description: 'Preview sample content without changing your progress.',
        View: lazy(() => import('./components/views/ComponentGalleryView')) },
      { name: 'Techniques', description: 'Compare two views of the same content. Choices apply only here.',
        View: lazy(() => import('./components/techniques/TechniqueGallery')) },
    ]
  : null;

// React caches failed lazy imports. Keep navigation available and let the user
// decide when to reload the document to get the current asset URLs.
class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <ErrorState
      message={isDemo
        ? 'Could not open this view. Reloading resets demo progress and saved items.'
        : 'Could not open this view. Check your connection and reload the page.'}
      retryLabel="Reload page"
      onRetry={() => window.location.reload()}
    />;
  }
}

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

function isAdminRoute(route: string): route is AdminRoute {
  return route === 'employee-registry' || (ADMIN_WORKSPACE_ROUTES as readonly string[]).includes(route);
}

function isEmployeeRoute(route: string): route is typeof EMPLOYEE_WORKSPACE_ROUTES[number] {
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
          (preferred.activeRoute !== 'employee-registry' || user.primaryRole === 'learning_academy') &&
          (!isSystemAdminOnlyRoute(preferred.activeRoute) || isSysAdmin) &&
          allowsDemoRoute(user.primaryRole, preferred.activeRoute));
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
  const [roomDraft] = useState(() => new RoomDraft());
  const [accessAttempt, retryAccess] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<AuthUserProfile | null>(null);
  const [authError, setAuthError] = useState<AccessCode | 'UNAVAILABLE' | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceMode>('employee');
  const [activeRoute, setActiveRoute] = useState<AppRoute>('home');
  const [learner, setLearner] = useState(demoLearner);
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);

  useEffect(() => {
    if (profile && selectedModuleId === null) roomDraft.clear();
  }, [profile, selectedModuleId, roomDraft]);

  const applyLocation = useCallback((user: AuthUserProfile) => {
    const url = new URL(window.location.href);
    const stored = isDemo || url.hash ? null : readWorkspacePreference(user.id);
    const fallback = resolveAllowedWorkspaceState(user, stored);
    let next = fallback;
    let detail: number | null = null;
    let moduleId: number | null = null;
    let hash = url.hash;

    for (const [key, page] of [['knowledge', 'knowledge-hub'], ['community', 'community']] as const) {
      const id = url.searchParams.get(key);
      if (id && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && canAccessEmployeeWorkspace(user.roles)) {
        hash = '#/' + page + '/' + id;
        break;
      }
    }
    url.searchParams.delete('knowledge');
    url.searchParams.delete('community');

    // A module can open on top of a resource or post. Preserve that parent on reload.
    const match = /^#\/([a-z-]+)(?:\/([1-9]\d*))?(?:\/module\/([1-9]\d*))?$/.exec(hash);
    if (match) {
      const [, route, item, lesson] = match;
      const validItem = !item || ((route === 'knowledge-hub' || route === 'community') && Number.isSafeInteger(Number(item)));
      const validLesson = !lesson || (isEmployeeRoute(route) && Number.isSafeInteger(Number(lesson)));
      if (validItem && validLesson && (route === 'profile' || isEmployeeRoute(route) || isAdminRoute(route))) {
        const workspace = route === 'profile'
          ? (history.state?.workspace === 'admin' ? 'admin' : fallback.workspace)
          : isAdminRoute(route) ? 'admin' : 'employee';
        next = resolveAllowedWorkspaceState(user, { workspace, activeRoute: route });
        if (next.activeRoute === route) {
          detail = item ? Number(item) : null;
          moduleId = lesson ? Number(lesson) : null;
        }
      }
    }

    url.hash = '#/' + next.activeRoute + (detail ? '/' + detail : '') + (moduleId ? '/module/' + moduleId : '');
    if (url.href !== window.location.href) history.replaceState({ workspace: next.workspace }, '', url);
    setWorkspace(next.workspace);
    setActiveRoute(next.activeRoute);
    setSelectedModuleId(moduleId);
    setDetailId(detail);
    saveWorkspacePreference(user.id, next);
  }, []);

  useEffect(() => {
    if (!profile) return;
    const restore = () => applyLocation(profile);
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, [profile, applyLocation]);

  useEffect(() => {
    let revision = 0;
    async function loadProfile(signedIn: boolean) {
      // A response for a previous session must never reopen its workspace.
      const current = ++revision;
      setAuthError(null);
      setProfile(null);
      setAuthReady(!signedIn);
      if (!signedIn) return;
      try {
        const res = await authFetch('/api/auth/me');
        const data = await res.json();
        if (current !== revision) return;
        if (!res.ok) {
          setAuthError(data.code || 'UNAVAILABLE');
          return;
        }
        roomDraft.verifyOwner(data.user.uid);
        applyLocation(data.user);
        setProfile(data.user);
      } catch {
        if (current === revision) setAuthError('UNAVAILABLE');
      } finally {
        if (current === revision) setAuthReady(true);
      }
    }
    const unsubscribe = auth ? onAuthStateChanged(auth, user => loadProfile(Boolean(user))) : undefined;
    const stopListening = auth && onAccessDenied(code => {
      revision++;
      setProfile(null);
      if (code !== 'INVALID_TOKEN' && code !== 'SIGN_IN_AGAIN') roomDraft.clear();
      setAuthError(code);
      setAuthReady(true);
    });
    if (!auth) void loadProfile(true);
    return () => {
      revision++;
      unsubscribe?.();
      stopListening?.();
    };
  }, [applyLocation, accessAttempt, roomDraft]);

  function navigate(hash: string, replace = false) {
    if (!profile || hash === location.hash) return;
    const state = { workspace, from: replace ? null : location.hash };
    const destination = new URL(hash, location.href);
    const url = activeRoute === 'explore' && !/^#\/explore(?:\/|$)/.test(hash)
      ? withExplore(destination, defaults) : destination;
    if (replace) history.replaceState(state, '', url);
    else history.pushState(state, '', url);
    applyLocation(profile);
    const openingPanel = activeRoute === 'knowledge-hub' && hash.startsWith('#/knowledge-hub/');
    if (!openingPanel) window.scrollTo(0, 0);
  }

  const handleRouteChange = (route: AppRoute) => {
    if (route === 'explore' && activeRoute === 'explore' && selectedModuleId && history.state?.from === '#/explore') {
      history.back();
      return;
    }
    navigate('#/' + route);
  };
  const handleWorkspaceChange = (mode: WorkspaceMode) =>
    handleRouteChange(mode === 'admin' ? 'admin-dashboard' : 'home');
  const openResource = (id: number) => navigate('#/knowledge-hub/' + id);
  const openModule = (id: number) => {
    const parent = activeRoute === 'profile' ? '#/home' : '#/' + activeRoute + (detailId ? '/' + detailId : '');
    navigate(parent + '/module/' + id);
  };
  const closeDetail = () => {
    if (history.state?.from) history.back();
    else navigate('#/' + activeRoute + (selectedModuleId && detailId ? '/' + detailId : ''), true);
  };

  function changeDemoRole(role: RoleCode) {
    if (!isDemo || !profile) return;
    const next = { ...profile, primaryRole: role, roles: [role] };
    selectDemoRole(role);
    setProfile(next);
    history.replaceState(null, '', role === 'employee' ? '#/home' : '#/admin-dashboard');
    applyLocation(next);
    window.scrollTo(0, 0);
  }

  const handleSignOut = async () => {
    if (profile) {
      clearWorkspacePreference(profile.id);
    }
    if (isDemo) return changeDemoRole('employee');
    roomDraft.clear();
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
        {isDemo ? <p role="alert">Could not load the demo. Reload the page to try again.</p> : <LoginPage access={authError} retry={() => retryAccess(n => n+1)} />}
      </ToastProvider>
    );
  }

  const renderContent = () => {
    if (activeRoute === 'profile') {
      return <ProfileView key={profile.id} user={profile} />;
    }

    const canAdmin = isStaffRole(profile.roles);
    const canEmployee = canAccessEmployeeWorkspace(profile.roles);

    if (workspace === 'admin' && canAdmin) {
      if (SampleAdmin && isAdminRoute(activeRoute) &&
        activeRoute !== 'module-management' && activeRoute !== 'community-moderation') {
        return <Suspense fallback={<p role="status">Loading sample data…</p>}>
          <SampleAdmin key={profile.primaryRole + activeRoute} route={activeRoute}
            role={profile.primaryRole} navigate={handleRouteChange} />
        </Suspense>;
      }
      switch (activeRoute as AdminRoute) {
        case 'admin-dashboard':
          return <AdminDashboardView currentUser={profile} onNavigate={handleRouteChange} />;
        case 'employee-registry':
        case 'user-management':
          return <PeopleView key={profile.id + activeRoute} route={activeRoute === 'employee-registry' ? 'employee-registry' : 'user-management'}
            actor={profile.id} navigate={handleRouteChange} />;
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
          return <EmptyState icon={BarChart3} title="No learning report connected"
            description="Open the admin dashboard to check the available account and configuration totals."
            action={<Button onClick={() => handleRouteChange('admin-dashboard')}>Open dashboard</Button>} />;
        default:
          return <AdminDashboardView currentUser={profile} onNavigate={handleRouteChange} />;
      }
    }

    if (canEmployee) {
      if (selectedModuleId !== null) {
        return (
          <ModulePlayerView
            key={profile.uid + '/' + selectedModuleId}
            uid={profile.uid}
            roomDraft={roomDraft}
            showOverview={activeRoute === 'explore'}
            moduleId={selectedModuleId}
            onBack={closeDetail}
          />
        );
      }
      switch (activeRoute) {
        case 'home':
          return (
            <EmployeeHomeView key={learner} allDone={isDemo && learner === 'finished'}
              user={profile}
              onNavigate={handleRouteChange}
              onOpenModule={openModule}
              onOpenKnowledgeResource={openResource}
            />
          );
        case 'explore':
          return (
            <ExploreLearningView
              onOpenModule={openModule}
              onCreateModule={
                canAdmin ? () => handleRouteChange('module-management') : undefined
              }
            />
          );
        case 'my-learning':
          return (
            <MyLearningView userId={profile.id}
              onOpenModule={openModule}
              onOpenKnowledgeResource={openResource}
              onNavigate={handleRouteChange}
            />
          );
        case 'notifications':
          return <NotificationsView onOpenModule={openModule} onNavigate={navigate} />;
        case 'knowledge-hub':
          return (
            <KnowledgeHubView
              initialResourceId={detailId}
              onSelectResource={openResource}
              onClearInitialResource={closeDetail}
              onOpenModule={openModule}
              onManageContent={
                canAdmin ? () => handleRouteChange('content-management') : undefined
              }
            />
          );
        case 'community':
          return (
            <LearningCommunityView
              initialPostId={detailId}
              onSelectPost={id => navigate('#/community/' + id)}
              onClearInitialPost={closeDetail}
              onOpenKnowledgeResource={openResource}
              onOpenModule={openModule}
            />
          );
        case 'ai-companion':
          return <AiCompanionView open={openResource} />;
        default:
          return (
            <EmployeeHomeView key={learner} allDone={isDemo && learner === 'finished'}
              user={profile}
              onNavigate={handleRouteChange}
              onOpenModule={openModule}
              onOpenKnowledgeResource={openResource}
            />
          );
      }
    }

    // Fallback for staff accounts without employee role
    if (canAdmin) {
      return <AdminDashboardView currentUser={profile} onNavigate={handleRouteChange} />;
    }

    return <ProfileView key={profile.id} user={profile} />;
  };

  return (
    <ToastProvider>
      <AppShell
        demoControls={isDemo && Galleries && (
          <div className="flex flex-wrap items-center justify-center gap-2 bg-secondary px-2 py-1 text-xs font-semibold text-primary sm:justify-end sm:px-8">
            <label className="flex flex-col items-center gap-1 sm:flex-row sm:gap-2">
              Demo role
              <select className="h-11 rounded-md bg-card px-1 text-primary" value={profile.primaryRole}
                onChange={event => changeDemoRole(event.target.value as RoleCode)}>
                {Object.entries(ROLE_LABELS).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
              </select>
            </label>
            {activeRoute === 'home' && !selectedModuleId && (
              <label className="flex flex-col items-center gap-1 sm:flex-row sm:gap-2">
                Learner
                <select className="h-11 rounded-md bg-card px-1 text-primary" value={learner}
                  onChange={event => {
                    const state = event.target.value as DemoLearner;
                    selectDemoLearner(state);
                    setLearner(state);
                  }}>
                  <option value="new">New</option>
                  <option value="learning">Learning</option>
                  <option value="finished">All modules complete</option>
                </select>
              </label>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              {!selectedModuleId && Galleries.map(({ name, description, View }) => (
                <Dialog key={name}>
                  <DialogTrigger asChild><Button variant="outline" size="sm">{name}</Button></DialogTrigger>
                  <DialogContent className="block h-dvh w-full max-w-none overflow-y-auto rounded-none border-0 bg-background p-0 font-sans [&>button]:size-11 [&>button]:grid [&>button]:place-items-center">
                    <div className="mx-auto max-w-6xl px-4 pb-24 pt-4 sm:px-8">
                      <DialogClose asChild><Button variant="outline">Back</Button></DialogClose>
                      <DialogTitle className="mt-8 text-[28px] leading-tight text-primary">{name}</DialogTitle>
                      <DialogDescription className="mb-8 mt-2">{description}</DialogDescription>
                      <PageBoundary>
                        <Suspense fallback={<p role="status">Loading {name}…</p>}><View /></Suspense>
                      </PageBoundary>
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          </div>
        )}
        user={profile}
        workspace={workspace}
        activeRoute={activeRoute}
        onWorkspaceChange={handleWorkspaceChange}
        onRouteChange={handleRouteChange}
        onOpenModule={openModule}
        onSignOut={handleSignOut}
      >
        <ExampleProvider>
          <PageBoundary key={selectedModuleId ?? activeRoute}>
            <Suspense fallback={<p role="status">Loading page…</p>}>{renderContent()}</Suspense>
          </PageBoundary>
        </ExampleProvider>
      </AppShell>
    </ToastProvider>
  );
}
