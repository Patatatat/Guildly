import { useEffect, useState } from 'react';
import { GuildSwitcherModal } from './components/GuildSwitcherModal';
import { Layout, type WorkspaceSection } from './components/Layout';
import { createSampleGuildWorkspace } from './data/sampleGuild';
import { deleteWorkspace, replaceAllWorkspaces, saveWorkspace, seedIfEmpty } from './lib/db';
import type { GuildWorkspace } from './types/workspace';
import { AnnouncementsView } from './views/AnnouncementsView';
import { BackupView } from './views/BackupView';
import { DashboardView } from './views/DashboardView';
import { EventsView } from './views/EventsView';
import { LandingPage } from './views/LandingPage';
import { PublicDemoPage } from './views/PublicDemoPage';
import { PublishView } from './views/PublishView';
import { ResourcesView } from './views/ResourcesView';
import { RolesView } from './views/RolesView';
import { RosterView } from './views/RosterView';

type AppRoute = 'landing' | 'app' | 'public';

function parseRoute(hash: string): AppRoute {
  if (hash === '#/app') return 'app';
  if (hash === '#/public') return 'public';
  return 'landing';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.hash));
  const [workspaces, setWorkspaces] = useState<GuildWorkspace[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [section, setSection] = useState<WorkspaceSection>('dashboard');
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    seedIfEmpty(createSampleGuildWorkspace)
      .then((rows) => {
        if (cancelled) return;
        setWorkspaces(rows);
        setActiveId(rows[0]?.id ?? null);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : 'Unable to open local IndexedDB storage.';
        setStorageError(message);
        const fallback = createSampleGuildWorkspace();
        setWorkspaces([fallback]);
        setActiveId(fallback.id);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const navigateRoute = (next: AppRoute) => {
    const hash = next === 'app' ? '#/app' : next === 'public' ? '#/public' : '#/';
    window.location.hash = hash;
    setRoute(next);
  };

  if (route === 'landing') {
    return (
      <LandingPage
        onOpenApp={() => navigateRoute('app')}
        onOpenPublicDemo={() => navigateRoute('public')}
      />
    );
  }

  if (route === 'public') {
    return (
      <PublicDemoPage
        onGoHome={() => navigateRoute('landing')}
        onOpenApp={() => navigateRoute('app')}
      />
    );
  }

  const activeWorkspace = workspaces.find((ws) => ws.id === activeId) ?? workspaces[0];

  const handleSaveWorkspace = (next: GuildWorkspace) => {
    setWorkspaces((prev) => {
      const exists = prev.some((ws) => ws.id === next.id);
      return exists ? prev.map((ws) => (ws.id === next.id ? next : ws)) : [...prev, next];
    });
    saveWorkspace(next).catch((error: unknown) => {
      setStorageError(error instanceof Error ? error.message : 'Failed to persist changes locally.');
    });
  };

  const handleDeleteWorkspace = (id: string) => {
    if (workspaces.length <= 1) return;
    const remaining = workspaces.filter((ws) => ws.id !== id);
    setWorkspaces(remaining);
    if (activeId === id) {
      setActiveId(remaining[0]?.id ?? null);
    }
    deleteWorkspace(id).catch((error: unknown) => {
      setStorageError(error instanceof Error ? error.message : 'Failed to delete workspace.');
    });
  };

  const handleImportAdd = (imported: GuildWorkspace[]) => {
    setWorkspaces((prev) => [...prev, ...imported]);
    if (imported[0]) {
      setActiveId(imported[0].id);
    }
    Promise.all(imported.map((ws) => saveWorkspace(ws))).catch((error: unknown) => {
      setStorageError(error instanceof Error ? error.message : 'Failed to save imported workspaces.');
    });
  };

  const handleImportReplace = (imported: GuildWorkspace[]) => {
    setWorkspaces(imported);
    setActiveId(imported[0]?.id ?? null);
    replaceAllWorkspaces(imported).catch((error: unknown) => {
      setStorageError(error instanceof Error ? error.message : 'Failed to replace local data.');
    });
  };

  const handleResetSample = () => {
    const sample = createSampleGuildWorkspace();
    setWorkspaces([sample]);
    setActiveId(sample.id);
    setSection('dashboard');
    replaceAllWorkspaces([sample]).catch((error: unknown) => {
      setStorageError(error instanceof Error ? error.message : 'Failed to reset local data.');
    });
  };

  if (loading || !activeWorkspace) {
    return (
      <main className="main-area">
        <div className="page-container">
          <div className="card">Loading local Guildly workspace...</div>
        </div>
      </main>
    );
  }

  return (
    <>
      <Layout
        workspace={activeWorkspace}
        activeSection={section}
        onSelectSection={setSection}
        onOpenGuildSwitcher={() => setSwitcherOpen(true)}
        onGoHome={() => navigateRoute('landing')}
        onOpenPublicDemo={() => navigateRoute('public')}
      >
        {storageError && <div className="callout callout-warning">{storageError}</div>}
        {section === 'roster' ? (
          <RosterView workspace={activeWorkspace} onUpdateWorkspace={handleSaveWorkspace} />
        ) : section === 'roles' ? (
          <RolesView workspace={activeWorkspace} onUpdateWorkspace={handleSaveWorkspace} />
        ) : section === 'announcements' ? (
          <AnnouncementsView workspace={activeWorkspace} onUpdateWorkspace={handleSaveWorkspace} />
        ) : section === 'events' ? (
          <EventsView workspace={activeWorkspace} onUpdateWorkspace={handleSaveWorkspace} />
        ) : section === 'resources' ? (
          <ResourcesView workspace={activeWorkspace} onUpdateWorkspace={handleSaveWorkspace} />
        ) : section === 'publish' ? (
          <PublishView workspace={activeWorkspace} onUpdateWorkspace={handleSaveWorkspace} />
        ) : section === 'backup' ? (
          <BackupView
            workspaces={workspaces}
            activeWorkspace={activeWorkspace}
            onImportAdd={handleImportAdd}
            onImportReplace={handleImportReplace}
            onResetSample={handleResetSample}
          />
        ) : (
          <DashboardView
            workspace={activeWorkspace}
            onNavigate={setSection}
            onOpenGuildSettings={() => setSwitcherOpen(true)}
          />
        )}
      </Layout>

      <GuildSwitcherModal
        open={switcherOpen}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onClose={() => setSwitcherOpen(false)}
        onSelectWorkspace={setActiveId}
        onSaveWorkspace={handleSaveWorkspace}
        onDeleteWorkspace={handleDeleteWorkspace}
      />
    </>
  );
}
