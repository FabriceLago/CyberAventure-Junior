import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  Layers,
  FlaskConical,
  Wrench,
  ShieldCheck,
  Menu,
  X,
  RotateCcw,
} from 'lucide-react';
import { ETHICAL_CHARTER, LEARNING_STAGES } from './data/cyberData';
import { HOME_SECURITY_CHECKLIST } from './data/extraContent';
import { DashboardOverview, type AppView } from './components/DashboardOverview';
import { RoadmapSection } from './components/RoadmapSection';
import { PlatformsSection } from './components/PlatformsSection';
import { LAB_META, MiniLabSection, type LabId } from './components/MiniLabSection';
import { AtelierLexiqueSection } from './components/AtelierLexiqueSection';
import { ParentGuideSection } from './components/ParentGuideSection';

interface StoredProgress {
  completedMilestones: string[];
  triedPlatforms: string[];
  completedLabs: LabId[];
  checkedCharterIds: string[];
  checkedHomeIds: string[];
  explorerName: string;
}

const STORAGE_KEY = 'cyberaventure-junior-progress-v1';

const DEFAULT_PROGRESS: StoredProgress = {
  completedMilestones: [],
  triedPlatforms: [],
  completedLabs: [],
  checkedCharterIds: [],
  checkedHomeIds: [],
  explorerName: '',
};

const NAV_ITEMS: { id: AppView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'parcours', label: 'Parcours (4 îles)', icon: Compass },
  { id: 'plateformes', label: 'Plateformes (9)', icon: Layers },
  { id: 'labo', label: 'Mini-Labo (17)', icon: FlaskConical },
  { id: 'atelier', label: 'Atelier & Dico', icon: Wrench },
  { id: 'parent', label: 'Guide parent', icon: ShieldCheck },
];

function loadProgress(): StoredProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      completedMilestones: Array.isArray(parsed.completedMilestones)
        ? parsed.completedMilestones
        : [],
      triedPlatforms: Array.isArray(parsed.triedPlatforms) ? parsed.triedPlatforms : [],
      completedLabs: Array.isArray(parsed.completedLabs) ? parsed.completedLabs : [],
      checkedCharterIds: Array.isArray(parsed.checkedCharterIds)
        ? parsed.checkedCharterIds
        : [],
      checkedHomeIds: Array.isArray(parsed.checkedHomeIds) ? parsed.checkedHomeIds : [],
      explorerName: typeof parsed.explorerName === 'string' ? parsed.explorerName : '',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedPlatformId, setSelectedPlatformId] = useState<string | null>('interland');
  const [activeLab, setActiveLab] = useState<LabId>('password');
  const [atelierTab, setAtelierTab] = useState<'seance' | 'projets' | 'lexique'>('seance');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [progress]);

  const totalMilestones = LEARNING_STAGES.reduce((sum, s) => sum + s.milestones.length, 0);
  const totalPoints =
    LAB_META.length + totalMilestones + ETHICAL_CHARTER.length + HOME_SECURITY_CHECKLIST.length;
  const earnedPoints =
    progress.completedLabs.length +
    progress.completedMilestones.length +
    progress.checkedCharterIds.length +
    progress.checkedHomeIds.length;
  const overallPct = Math.round((earnedPoints / totalPoints) * 100);

  const handleToggleMilestone = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      completedMilestones: prev.completedMilestones.includes(id)
        ? prev.completedMilestones.filter((item) => item !== id)
        : [...prev.completedMilestones, id],
    }));
  };

  const handleToggleTriedPlatform = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      triedPlatforms: prev.triedPlatforms.includes(id)
        ? prev.triedPlatforms.filter((item) => item !== id)
        : [...prev.triedPlatforms, id],
    }));
  };

  const handleCompleteLab = (id: LabId) => {
    setProgress((prev) => {
      if (prev.completedLabs.includes(id)) return prev;
      const nextLabs = [...prev.completedLabs, id];
      const nextMilestones = [...prev.completedMilestones];

      if (id === 'password' && !nextMilestones.includes('m1-password')) {
        nextMilestones.push('m1-password');
      }
      if (id === 'firewall' && !nextMilestones.includes('m2-firewall')) {
        nextMilestones.push('m2-firewall');
      }
      if (id === 'cipher' && !nextMilestones.includes('m3-cipher')) {
        nextMilestones.push('m3-cipher');
      }
      if (nextLabs.length >= 4 && !nextMilestones.includes('m4-all-labs')) {
        nextMilestones.push('m4-all-labs');
      }

      return {
        ...prev,
        completedLabs: nextLabs,
        completedMilestones: nextMilestones,
      };
    });
  };

  const handleToggleCharter = (id: string) => {
    setProgress((prev) => {
      const nextChecked = prev.checkedCharterIds.includes(id)
        ? prev.checkedCharterIds.filter((item) => item !== id)
        : [...prev.checkedCharterIds, id];
      const nextMilestones = [...prev.completedMilestones];
      if (
        nextChecked.length === ETHICAL_CHARTER.length &&
        !nextMilestones.includes('m4-charter')
      ) {
        nextMilestones.push('m4-charter');
      }
      return {
        ...prev,
        checkedCharterIds: nextChecked,
        completedMilestones: nextMilestones,
      };
    });
  };

  const handleToggleHomeCheck = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      checkedHomeIds: prev.checkedHomeIds.includes(id)
        ? prev.checkedHomeIds.filter((item) => item !== id)
        : [...prev.checkedHomeIds, id],
    }));
  };

  const navigateTo = (view: AppView) => {
    if (view === 'atelier') {
      setAtelierTab('seance');
    }
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPlatformAndOpen = (platformId: string) => {
    setSelectedPlatformId(platformId);
    navigateTo('plateformes');
  };

  const handleLaunchLab = (labId: LabId) => {
    setActiveLab(labId);
    navigateTo('labo');
  };

  const handleOpenGlossary = () => {
    setAtelierTab('lexique');
    setActiveView('atelier');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  const handleExportProgress = () => {
    const payload = {
      app: 'CyberAventure Junior',
      exportedAt: new Date().toISOString(),
      progress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = (progress.explorerName.trim() || 'explorateur')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    link.download = `cyberaventure-carnet-${safeName}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportProgress = async (
    file: File
  ): Promise<{ ok: boolean; message: string }> => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { progress?: Partial<StoredProgress> } & Partial<StoredProgress>;
      const source = parsed.progress ?? parsed;
      if (!source || typeof source !== 'object') {
        return { ok: false, message: 'Ce fichier ne contient pas de sauvegarde CyberAventure.' };
      }
      const next: StoredProgress = {
        completedMilestones: Array.isArray(source.completedMilestones)
          ? source.completedMilestones
          : [],
        triedPlatforms: Array.isArray(source.triedPlatforms) ? source.triedPlatforms : [],
        completedLabs: Array.isArray(source.completedLabs) ? source.completedLabs : [],
        checkedCharterIds: Array.isArray(source.checkedCharterIds)
          ? source.checkedCharterIds
          : [],
        checkedHomeIds: Array.isArray(source.checkedHomeIds) ? source.checkedHomeIds : [],
        explorerName: typeof source.explorerName === 'string' ? source.explorerName : '',
      };
      setProgress(next);
      return {
        ok: true,
        message: `Carnet restauré (${next.completedLabs.length} défis et ${next.completedMilestones.length} objectifs).`,
      };
    } catch {
      return { ok: false, message: 'Fichier JSON invalide : vérifiez qu’il s’agit bien d’une sauvegarde exportée.' };
    }
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F3F7F5] text-[#132620] flex">
      {/* Desktop Left Sidebar (Soft-Green Minimal Dashboard Navigation) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#E2ECE7] sticky top-0 h-screen justify-between p-5 no-print">
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="flex items-center gap-2.5 px-2 text-left cursor-pointer"
          >
            <span className="w-8 h-8 rounded-xl bg-[#168061] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#132620] whitespace-nowrap">
              CyberAventure
            </span>
          </button>

          <nav aria-label="Menu principal" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                    isActive
                      ? 'bg-[#E6F4EE] text-[#0F5C45] font-semibold'
                      : 'text-[#5A6E66] hover:bg-[#F5FAF7] hover:text-[#132620]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#168061]' : 'text-[#6C8279]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Explorer Progress Summary */}
        <div className="pt-5 border-t border-[#E2ECE7] space-y-3">
          <div className="px-2 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#132620] truncate">
                {progress.explorerName.trim() || 'Explorateur 9 ans'}
              </span>
              <span className="font-mono font-semibold text-[#168061] tabular-nums">
                {overallPct}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#EAF2EE] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#168061] rounded-full transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#5A6E66] tabular-nums">
              {progress.completedLabs.length}/{LAB_META.length} défis · Sauvegarde locale
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetProgress}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5A6E66] hover:text-[#132620] hover:bg-[#F3F7F5] rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E2ECE7] px-4 sm:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden p-2 rounded-lg text-[#5A6E66] hover:bg-[#F3F7F5] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-bold text-[#132620] lg:hidden whitespace-nowrap">
                CyberAventure
              </span>
              <span className="hidden lg:inline text-[#5A6E66] whitespace-nowrap">
                CyberAventure
              </span>
              <span className="text-[#B8CBC2]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#132620] truncate">{currentNav.label}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateTo(activeView === 'labo' ? 'parent' : 'labo')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeView === 'labo' ? 'Voir le diplôme' : 'Essayer un défi'}
          </button>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-[#E2ECE7] px-4 py-3 space-y-1 no-print">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                    isActive
                      ? 'bg-[#E6F4EE] text-[#0F5C45] font-semibold'
                      : 'text-[#5A6E66] hover:bg-[#F5FAF7]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Active View Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {activeView === 'dashboard' && (
            <DashboardOverview
              explorerName={progress.explorerName}
              completedLabs={progress.completedLabs}
              completedMilestones={progress.completedMilestones}
              triedPlatforms={progress.triedPlatforms}
              checkedCharterIds={progress.checkedCharterIds}
              checkedHomeIds={progress.checkedHomeIds}
              onNavigate={navigateTo}
              onLaunchLab={handleLaunchLab}
              onSelectPlatform={handleSelectPlatformAndOpen}
              onOpenGlossary={handleOpenGlossary}
            />
          )}

          {activeView === 'parcours' && (
            <RoadmapSection
              completedMilestones={progress.completedMilestones}
              onToggleMilestone={handleToggleMilestone}
              onSelectPlatform={handleSelectPlatformAndOpen}
            />
          )}

          {activeView === 'plateformes' && (
            <PlatformsSection
              selectedPlatformId={selectedPlatformId}
              onSelectPlatform={setSelectedPlatformId}
              triedPlatforms={progress.triedPlatforms}
              onToggleTriedPlatform={handleToggleTriedPlatform}
            />
          )}

          {activeView === 'labo' && (
            <MiniLabSection
              activeLab={activeLab}
              onSelectLab={setActiveLab}
              completedLabs={progress.completedLabs}
              onCompleteLab={handleCompleteLab}
            />
          )}

          {activeView === 'atelier' && (
            <AtelierLexiqueSection
              onLaunchLab={handleLaunchLab}
              initialTab={atelierTab}
            />
          )}

          {activeView === 'parent' && (
            <ParentGuideSection
              checkedCharterIds={progress.checkedCharterIds}
              onToggleCharter={handleToggleCharter}
              checkedHomeIds={progress.checkedHomeIds}
              onToggleHomeCheck={handleToggleHomeCheck}
              explorerName={progress.explorerName}
              onExplorerNameChange={(name) =>
                setProgress((prev) => ({ ...prev, explorerName: name }))
              }
              completedLabs={progress.completedLabs}
              onExportProgress={handleExportProgress}
              onImportProgress={handleImportProgress}
            />
          )}
        </main>
      </div>
    </div>
  );
}
