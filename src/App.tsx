import { useEffect, useState } from 'react';
import { GuildSwitcherModal } from './components/GuildSwitcherModal';
import { Layout, type WorkspaceSection } from './components/Layout';
import { createSampleGuildWorkspace } from './data/sampleGuild';
import { deleteWorkspace, saveWorkspace, seedIfEmpty } from './lib/db';
import type { GuildWorkspace } from './types/workspace';
import { AnnouncementsView } from './views/AnnouncementsView';
import { DashboardView } from './views/DashboardView';
import { EventsView } from './views/EventsView';
import { ResourcesView } from './views/ResourcesView';
import { RolesView } from './views/RolesView';
import { RosterView } from './views/RosterView';

export function App() {
  const [workspaces, setWorkspaces] = useState<GuildWorkspace[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [section, setSection] = useState<WorkspaceSection>('dashboard');
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);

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
        onGoHome={() => setSection('dashboard')}
        onOpenPublicDemo={() => setSection('dashboard')}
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
