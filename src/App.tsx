import { useCallback, useEffect, useRef, useState } from 'react';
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
  Volume2,
  VolumeX,
  Lock,
  Users,
  Type,
} from 'lucide-react';
import { ETHICAL_CHARTER, LEARNING_STAGES, PLATFORMS } from './content/cyberData';
import { CYBER_BELTS, HOME_SECURITY_CHECKLIST } from './content/extraContent';
import { DashboardOverview, type AppView } from './components/DashboardOverview';
import { RoadmapSection } from './components/RoadmapSection';
import { PlatformsSection } from './components/PlatformsSection';
import { LAB_META, MiniLabSection, type LabId } from './components/MiniLabSection';
import { AtelierLexiqueSection, type AtelierTab } from './components/AtelierLexiqueSection';
import { ParentGuideSection } from './components/ParentGuideSection';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ParentPinModal } from './components/ParentPinModal';
import { validateJsonBackupFile } from './utils/fileValidation';
import { playVictoryChime } from './utils/kidAudio';
import {
  ALLOWED_BELT_IDS,
  CREATION_PLATFORMS,
  DEFAULT_DUEL_STATS,
  DEFAULT_PROGRESS,
  type BeltId,
  type ChildProfile,
  type CreationEntry,
  type DuelStats,
  type FamilyWorkspaceState,
  type SessionLogEntry,
  type StoredProgress,
} from './types/progress';

const WORKSPACE_STORAGE_KEY = 'cyberaventure-family-workspace-v2';
const LEGACY_PROGRESS_KEY = 'cyberaventure-junior-progress-v1';
const LEGACY_CREATIONS_KEY = 'cyberaventure-creations-v1';

const NAV_ITEMS: { id: AppView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'parcours', label: 'Parcours (4 îles)', icon: Compass },
  { id: 'plateformes', label: 'Plateformes (9)', icon: Layers },
  { id: 'labo', label: `Mini-Labo (${LAB_META.length})`, icon: FlaskConical },
  { id: 'atelier', label: 'Atelier & Duel', icon: Wrench },
  { id: 'parent', label: 'Guide parent', icon: ShieldCheck },
];

const VALID_LAB_IDS = new Set<string>(LAB_META.map((l) => l.id));
const VALID_PLATFORM_IDS = new Set<string>(PLATFORMS.map((p) => p.id));
const VALID_CHARTER_IDS = new Set<string>(ETHICAL_CHARTER.map((c) => c.id));
const VALID_HOME_IDS = new Set<string>(HOME_SECURITY_CHECKLIST.map((h) => h.id));
const VALID_MILESTONE_IDS = new Set<string>(
  LEARNING_STAGES.flatMap((s) => s.milestones.map((m) => m.id))
);
const VALID_CREATION_PLATFORMS = new Set<string>(CREATION_PLATFORMS);
const VALID_BELT_IDS = new Set<string>(ALLOWED_BELT_IDS);

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

function sanitizeStoredProgress(source: Partial<StoredProgress>): StoredProgress {
  const pickAllowed = (list: unknown, allowlist: Set<string>): string[] =>
    Array.isArray(list)
      ? Array.from(new Set(list.filter((v): v is string => typeof v === 'string' && allowlist.has(v))))
      : [];

  const creations: CreationEntry[] = Array.isArray(source.creations)
    ? source.creations
        .filter((item): item is CreationEntry => {
          if (!item || typeof item !== 'object') return false;
          return VALID_CREATION_PLATFORMS.has(item.platform) && Boolean(cleanStr(item.title, 60));
        })
        .slice(0, 30)
        .map((item, idx) => ({
          id: cleanStr(item.id, 40) || `cr-${idx + 1}`,
          platform: item.platform,
          title: cleanStr(item.title, 60),
          note: cleanStr(item.note, 140) || 'Projet réussi !',
          createdAt: cleanStr(item.createdAt, 24),
        }))
    : [];

  const clampInt = (v: unknown, max: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;

  const rawDuel = source.duelStats;
  const duelStats: DuelStats =
    rawDuel && typeof rawDuel === 'object'
      ? {
          gamesPlayed: clampInt(rawDuel.gamesPlayed, 10000),
          childWins: clampInt(rawDuel.childWins, 10000),
          parentWins: clampInt(rawDuel.parentWins, 10000),
          draws: clampInt(rawDuel.draws, 10000),
          bestChildScore: clampInt(rawDuel.bestChildScore, 10),
          lastPlayedAt: cleanStr(rawDuel.lastPlayedAt, 24),
        }
      : { ...DEFAULT_DUEL_STATS };

  const sessionHistory: SessionLogEntry[] = Array.isArray(source.sessionHistory)
    ? source.sessionHistory
        .filter(
          (s): s is SessionLogEntry =>
            Boolean(s && typeof s === 'object' && typeof s.dateIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.dateIso))
        )
        .slice(0, 60)
        .map((s, idx) => ({
          id: cleanStr(s.id, 40) || `ses-${idx + 1}`,
          dateIso: s.dateIso,
          title: cleanStr(s.title, 80) || 'Séance CyberAventure',
          minutes: Math.max(5, Math.min(60, clampInt(s.minutes, 60) || 15)),
        }))
    : [];

  return {
    completedMilestones: pickAllowed(source.completedMilestones, VALID_MILESTONE_IDS),
    triedPlatforms: pickAllowed(source.triedPlatforms, VALID_PLATFORM_IDS),
    completedLabs: pickAllowed(source.completedLabs, VALID_LAB_IDS) as LabId[],
    checkedCharterIds: pickAllowed(source.checkedCharterIds, VALID_CHARTER_IDS),
    checkedHomeIds: pickAllowed(source.checkedHomeIds, VALID_HOME_IDS),
    earnedBelts: pickAllowed(source.earnedBelts, VALID_BELT_IDS) as BeltId[],
    explorerName: cleanStr(source.explorerName, 24),
    creations,
    duelStats,
    sessionHistory,
  };
}

function loadWorkspace(): FamilyWorkspaceState {
  try {
    const rawV2 = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<FamilyWorkspaceState>;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const profiles: ChildProfile[] = parsed.profiles.slice(0, 4).map((p, idx) => ({
          id: cleanStr(p?.id, 32) || `profile-${idx + 1}`,
          progress: sanitizeStoredProgress(p?.progress ?? {}),
        }));
        const activeExists = profiles.some((p) => p.id === parsed.activeProfileId);
        return {
          activeProfileId: activeExists ? parsed.activeProfileId! : profiles[0].id,
          profiles,
          soundEnabled: parsed.soundEnabled !== false,
          readingComfort: parsed.readingComfort === true,
          parentPinHash:
            typeof parsed.parentPinHash === 'string' && /^[a-f0-9]{64}$/.test(parsed.parentPinHash)
              ? parsed.parentPinHash
              : null,
        };
      }
    }

    // Transparent migration from v1 single-profile + creations localStorage keys
    let migratedProgress: Partial<StoredProgress> = {};
    const legacyRaw = window.localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as Partial<StoredProgress>;
      if (parsed && typeof parsed === 'object') {
        migratedProgress = { ...parsed };
      }
    }
    const legacyCreationsRaw = window.localStorage.getItem(LEGACY_CREATIONS_KEY);
    if (legacyCreationsRaw) {
      const parsedCreations = JSON.parse(legacyCreationsRaw);
      if (Array.isArray(parsedCreations)) {
        migratedProgress.creations = parsedCreations;
      }
    }

    return {
      activeProfileId: 'profile-1',
      profiles: [{ id: 'profile-1', progress: sanitizeStoredProgress(migratedProgress) }],
      soundEnabled: true,
      readingComfort: false,
      parentPinHash: null,
    };
  } catch {
    return {
      activeProfileId: 'profile-1',
      profiles: [{ id: 'profile-1', progress: { ...DEFAULT_PROGRESS } }],
      soundEnabled: true,
      readingComfort: false,
      parentPinHash: null,
    };
  }
}

export default function App() {
  const [workspace, setWorkspace] = useState<FamilyWorkspaceState>(() => loadWorkspace());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedPlatformId, setSelectedPlatformId] = useState<string | null>('interland');
  const [activeLab, setActiveLab] = useState<LabId>('password');
  const [atelierTab, setAtelierTab] = useState<AtelierTab>('seance');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Parent PIN unlock session state & confirmation modal
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<'unlock-parent' | 'confirm-reset' | null>(null);

  // Background server auto-sync state (active only when parent is logged into /api/auth)
  const [serverAuth, setServerAuth] = useState<{ authenticated: boolean; csrfToken: string | null }>(
    { authenticated: false, csrfToken: null }
  );
  const autoSyncTimerRef = useRef<number | null>(null);
  const lastSyncedJsonRef = useRef<string>('');

  const activeProfile =
    workspace.profiles.find((p) => p.id === workspace.activeProfileId) ?? workspace.profiles[0];
  const progress = activeProfile.progress;

  const updateActiveProgress = useCallback(
    (updater: (prev: StoredProgress) => StoredProgress) => {
      setWorkspace((prev) => ({
        ...prev,
        profiles: prev.profiles.map((prof) =>
          prof.id === prev.activeProfileId ? { ...prof, progress: updater(prof.progress) } : prof
        ),
      }));
    },
    []
  );

  // Persist workspace locally
  useEffect(() => {
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore private-mode or quota errors
    }
  }, [workspace]);

  // Apply Reading Comfort (Grande Police / Dyslexie-friendly spacing) class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('reading-comfort', workspace.readingComfort);
  }, [workspace.readingComfort]);

  // Check if parent server session is already active on mount (for background auto-sync)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/status', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.authenticated === 'boolean') {
          setServerAuth({
            authenticated: data.authenticated,
            csrfToken: typeof data.csrfToken === 'string' ? data.csrfToken : null,
          });
        }
      })
      .catch(() => {
        // Offline / local mode — ignore silently
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Automatic debounced sync to server when parent is authenticated
  useEffect(() => {
    if (!serverAuth.authenticated || !serverAuth.csrfToken) return;
    const serialized = JSON.stringify(progress);
    if (serialized === lastSyncedJsonRef.current) return;

    if (autoSyncTimerRef.current) {
      window.clearTimeout(autoSyncTimerRef.current);
    }
    autoSyncTimerRef.current = window.setTimeout(() => {
      fetch('/api/progress', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'CyberAventure',
          'X-CSRF-Token': serverAuth.csrfToken!,
        },
        body: JSON.stringify({ progress }),
      })
        .then((res) => {
          if (res.ok) {
            lastSyncedJsonRef.current = serialized;
          }
        })
        .catch(() => {
          // Offline — local storage already holds latest state
        });
    }, 1500);

    return () => {
      if (autoSyncTimerRef.current) {
        window.clearTimeout(autoSyncTimerRef.current);
      }
    };
  }, [progress, serverAuth.authenticated, serverAuth.csrfToken]);

  const totalMilestones = LEARNING_STAGES.reduce((sum, s) => sum + s.milestones.length, 0);
  const totalPoints =
    LAB_META.length +
    totalMilestones +
    ETHICAL_CHARTER.length +
    HOME_SECURITY_CHECKLIST.length +
    CYBER_BELTS.length;
  const earnedPoints =
    progress.completedLabs.length +
    progress.completedMilestones.length +
    progress.checkedCharterIds.length +
    progress.checkedHomeIds.length +
    progress.earnedBelts.length;
  const overallPct = Math.round((earnedPoints / totalPoints) * 100);

  const handleToggleMilestone = (id: string) => {
    updateActiveProgress((prev) => ({
      ...prev,
      completedMilestones: prev.completedMilestones.includes(id)
        ? prev.completedMilestones.filter((item) => item !== id)
        : [...prev.completedMilestones, id],
    }));
  };

  const handleToggleTriedPlatform = (id: string) => {
    updateActiveProgress((prev) => ({
      ...prev,
      triedPlatforms: prev.triedPlatforms.includes(id)
        ? prev.triedPlatforms.filter((item) => item !== id)
        : [...prev.triedPlatforms, id],
    }));
  };

  const handleMarkTriedPlatform = (id: string) => {
    let newlyMarked = false;
    updateActiveProgress((prev) => {
      if (prev.triedPlatforms.includes(id)) return prev;
      newlyMarked = true;
      return {
        ...prev,
        triedPlatforms: [...prev.triedPlatforms, id],
      };
    });
    if (newlyMarked) {
      playVictoryChime(workspace.soundEnabled);
    }
  };

  const handleCompleteLab = (id: LabId) => {
    let newlyCompleted = false;
    updateActiveProgress((prev) => {
      if (prev.completedLabs.includes(id)) return prev;
      newlyCompleted = true;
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
    if (newlyCompleted) {
      playVictoryChime(workspace.soundEnabled);
    }
  };

  const handleToggleCharter = (id: string) => {
    updateActiveProgress((prev) => {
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
    updateActiveProgress((prev) => ({
      ...prev,
      checkedHomeIds: prev.checkedHomeIds.includes(id)
        ? prev.checkedHomeIds.filter((item) => item !== id)
        : [...prev.checkedHomeIds, id],
    }));
  };

  const handleAddCreation = (entry: CreationEntry) => {
    updateActiveProgress((prev) => ({
      ...prev,
      creations: [entry, ...prev.creations].slice(0, 30),
    }));
    playVictoryChime(workspace.soundEnabled);
  };

  const handleRemoveCreation = (id: string) => {
    updateActiveProgress((prev) => ({
      ...prev,
      creations: prev.creations.filter((item) => item.id !== id),
    }));
  };

  const handleRecordDuelResult = (childScore: number, parentScore: number) => {
    const today = new Date().toLocaleDateString('fr-FR');
    updateActiveProgress((prev) => ({
      ...prev,
      duelStats: {
        gamesPlayed: prev.duelStats.gamesPlayed + 1,
        childWins: prev.duelStats.childWins + (childScore > parentScore ? 1 : 0),
        parentWins: prev.duelStats.parentWins + (parentScore > childScore ? 1 : 0),
        draws: prev.duelStats.draws + (childScore === parentScore ? 1 : 0),
        bestChildScore: Math.max(prev.duelStats.bestChildScore, childScore),
        lastPlayedAt: today,
      },
    }));
  };

  const handleLogSession = useCallback(
    (title: string, minutes: number) => {
      const dateIso = new Date().toISOString().slice(0, 10);
      const entry: SessionLogEntry = {
        id: `ses-${Date.now()}`,
        dateIso,
        title: cleanStr(title, 80) || 'Séance CyberAventure',
        minutes,
      };
      updateActiveProgress((prev) => ({
        ...prev,
        sessionHistory: [entry, ...prev.sessionHistory].slice(0, 60),
      }));
    },
    [updateActiveProgress]
  );

  const navigateTo = (view: AppView) => {
    if (view === 'parent' && workspace.parentPinHash && !parentUnlocked) {
      setMobileMenuOpen(false);
      setPinModalMode('unlock-parent');
      return;
    }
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

  const handleEarnBelt = (beltId: BeltId) => {
    let newlyEarned = false;
    updateActiveProgress((prev) => {
      if (prev.earnedBelts.includes(beltId)) return prev;
      newlyEarned = true;
      return {
        ...prev,
        earnedBelts: [...prev.earnedBelts, beltId],
      };
    });
    if (newlyEarned) {
      playVictoryChime(workspace.soundEnabled);
    }
  };

  const handleOpenDuel = () => {
    setAtelierTab('duel');
    setActiveView('atelier');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBelts = () => {
    setAtelierTab('ceintures');
    setActiveView('atelier');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFamilyGames = () => {
    setAtelierTab('famille');
    setActiveView('atelier');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestReset = () => {
    setPinModalMode('confirm-reset');
  };

  const handleConfirmedReset = () => {
    updateActiveProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      explorerName: prev.explorerName,
    }));
    setPinModalMode(null);
  };

  const handleSwitchProfile = (profileId: string) => {
    setWorkspace((prev) =>
      prev.profiles.some((p) => p.id === profileId)
        ? { ...prev, activeProfileId: profileId }
        : prev
    );
  };

  const handleAddProfile = (name: string) => {
    const cleanName = cleanStr(name, 24);
    if (!cleanName) return;
    setWorkspace((prev) => {
      if (prev.profiles.length >= 4) return prev;
      const newId = `profile-${Date.now()}`;
      return {
        ...prev,
        activeProfileId: newId,
        profiles: [
          ...prev.profiles,
          { id: newId, progress: { ...DEFAULT_PROGRESS, explorerName: cleanName } },
        ],
      };
    });
  };

  const handleDeleteProfile = (id: string) => {
    setWorkspace((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const nextProfiles = prev.profiles.filter((p) => p.id !== id);
      const nextActive =
        prev.activeProfileId === id ? nextProfiles[0].id : prev.activeProfileId;
      return {
        ...prev,
        activeProfileId: nextActive,
        profiles: nextProfiles,
      };
    });
  };

  const handleExportProgress = () => {
    const payload = {
      app: 'CyberAventure Junior',
      version: 2,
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
    const fileCheck = validateJsonBackupFile(file);
    if (!fileCheck.ok) {
      return { ok: false, message: fileCheck.error || 'Fichier JSON refusé.' };
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        progress?: Partial<StoredProgress>;
      } & Partial<StoredProgress>;
      const source = parsed.progress ?? parsed;
      if (!source || typeof source !== 'object' || Array.isArray(source)) {
        return { ok: false, message: 'Ce fichier ne contient pas de sauvegarde CyberAventure.' };
      }
      const next = sanitizeStoredProgress(source);
      updateActiveProgress(() => next);
      return {
        ok: true,
        message: `Carnet restauré (${next.completedLabs.length} défis, ${next.earnedBelts.length} ceintures, ${next.creations.length} créations, ${next.sessionHistory.length} séances).`,
      };
    } catch {
      return {
        ok: false,
        message: 'Fichier JSON invalide : vérifiez qu’il s’agit bien d’une sauvegarde exportée.',
      };
    }
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0];
  const activeProfileLabel = progress.explorerName.trim() || 'Explorateur 9 ans';

  return (
    <div className="min-h-screen bg-[#F3F7F5] text-[#132620] flex">
      {/* Desktop Left Sidebar (Soft-Green Minimal Dashboard Navigation) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#E2ECE7] sticky top-0 h-screen justify-between p-5 no-print">
        <div className="space-y-6">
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

          {/* Multi-Child Profile Switcher (visible when 2+ profiles exist) */}
          {workspace.profiles.length > 1 && (
            <div className="px-2">
              <label
                htmlFor="sidebar-profile-select"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6E66] mb-1.5"
              >
                <Users className="w-3 h-3 text-[#168061]" aria-hidden="true" />
                <span>Profil actif</span>
              </label>
              <select
                id="sidebar-profile-select"
                value={workspace.activeProfileId}
                onChange={(e) => handleSwitchProfile(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#DCE8E2] bg-[#F7FAF8] text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
              >
                {workspace.profiles.map((prof, idx) => (
                  <option key={prof.id} value={prof.id}>
                    {prof.progress.explorerName.trim() || `Explorateur ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          <nav aria-label="Menu principal" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const isPinProtected =
                item.id === 'parent' && Boolean(workspace.parentPinHash) && !parentUnlocked;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                    isActive
                      ? 'bg-[#E6F4EE] text-[#0F5C45] font-semibold'
                      : 'text-[#5A6E66] hover:bg-[#F5FAF7] hover:text-[#132620]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#168061]' : 'text-[#6C8279]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {isPinProtected && (
                    <Lock className="w-3.5 h-3.5 text-[#89A096] shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Explorer Progress Summary */}
        <div className="pt-5 border-t border-[#E2ECE7] space-y-3">
          <div className="px-2 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#132620] truncate">{activeProfileLabel}</span>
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
              {progress.completedLabs.length}/{LAB_META.length} défis ·{' '}
              {serverAuth.authenticated ? 'Synchro auto active' : 'Sauvegarde locale'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRequestReset}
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
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E2ECE7] px-4 sm:px-8 flex items-center justify-between gap-3 no-print">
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

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setWorkspace((prev) => ({ ...prev, readingComfort: !prev.readingComfort }))
              }
              aria-pressed={workspace.readingComfort}
              title={
                workspace.readingComfort
                  ? 'Mode Confort de lecture activé (cliquer pour revenir à la taille standard)'
                  : 'Activer le mode Confort de lecture (police agrandie et espacement aéré)'
              }
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspace.readingComfort
                  ? 'bg-[#E6F4EE] text-[#0F5C45] border-[#168061]'
                  : 'text-[#5A6E66] hover:text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border-[#DCE8E2]'
              }`}
            >
              <Type
                className={`w-3.5 h-3.5 ${
                  workspace.readingComfort ? 'text-[#168061]' : 'text-[#6C8279]'
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {workspace.readingComfort ? 'Confort Aa+' : 'Aa+'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setWorkspace((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              aria-pressed={workspace.soundEnabled}
              title={
                workspace.soundEnabled
                  ? 'Carillons doux activés (cliquer pour couper)'
                  : 'Mode silencieux (cliquer pour activer les carillons)'
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#5A6E66] hover:text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {workspace.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#89A096]" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {workspace.soundEnabled ? 'Sons doux' : 'Silencieux'}
              </span>
            </button>

            <PWAInstallButton />

            <button
              type="button"
              onClick={() => navigateTo(activeView === 'labo' ? 'parent' : 'labo')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeView === 'labo' ? 'Voir le diplôme' : 'Essayer un défi'}
            </button>
          </div>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-[#E2ECE7] px-4 py-3 space-y-2 no-print">
            {workspace.profiles.length > 1 && (
              <div className="pb-2 border-b border-[#EDF3EF]">
                <select
                  aria-label="Choisir le profil enfant actif"
                  value={workspace.activeProfileId}
                  onChange={(e) => handleSwitchProfile(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] text-[#132620]"
                >
                  {workspace.profiles.map((prof, idx) => (
                    <option key={prof.id} value={prof.id}>
                      Profil : {prof.progress.explorerName.trim() || `Explorateur ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1">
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
              earnedBelts={progress.earnedBelts}
              creations={progress.creations}
              duelStats={progress.duelStats}
              sessionHistory={progress.sessionHistory}
              onNavigate={navigateTo}
              onLaunchLab={handleLaunchLab}
              onSelectPlatform={handleSelectPlatformAndOpen}
              onOpenGlossary={handleOpenGlossary}
              onOpenDuel={handleOpenDuel}
              onOpenBelts={handleOpenBelts}
              onOpenFamilyGames={handleOpenFamilyGames}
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
              onMarkTriedPlatform={handleMarkTriedPlatform}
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
              explorerName={progress.explorerName}
              soundEnabled={workspace.soundEnabled}
              completedLabs={progress.completedLabs}
              earnedBelts={progress.earnedBelts}
              onEarnBelt={handleEarnBelt}
              creations={progress.creations}
              onAddCreation={handleAddCreation}
              onRemoveCreation={handleRemoveCreation}
              duelStats={progress.duelStats}
              onRecordDuelResult={handleRecordDuelResult}
              sessionHistory={progress.sessionHistory}
              onLogSession={handleLogSession}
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
                updateActiveProgress((prev) => ({
                  ...prev,
                  explorerName: name.replace(/[\u0000-\u001F\u007F<>]/g, '').slice(0, 24),
                }))
              }
              completedLabs={progress.completedLabs}
              currentProgress={progress}
              onApplyServerProgress={(serverProg) =>
                updateActiveProgress(() => sanitizeStoredProgress(serverProg))
              }
              onAuthSessionChange={setServerAuth}
              onExportProgress={handleExportProgress}
              onImportProgress={handleImportProgress}
              parentPinEnabled={Boolean(workspace.parentPinHash)}
              onSetParentPinHash={(hash) => {
                setWorkspace((prev) => ({ ...prev, parentPinHash: hash }));
                setParentUnlocked(true);
              }}
              onLockParentSpace={() => {
                setParentUnlocked(false);
                setActiveView('dashboard');
              }}
              profiles={workspace.profiles}
              activeProfileId={workspace.activeProfileId}
              onSwitchProfile={handleSwitchProfile}
              onAddProfile={handleAddProfile}
              onDeleteProfile={handleDeleteProfile}
            />
          )}
        </main>
      </div>

      {/* Parent PIN Unlock / Anti-Accidental Reset Confirmation Modal */}
      {pinModalMode && (
        <ParentPinModal
          mode={pinModalMode}
          expectedPinHash={workspace.parentPinHash}
          profileLabel={activeProfileLabel}
          onSuccess={() => {
            if (pinModalMode === 'unlock-parent') {
              setParentUnlocked(true);
              setPinModalMode(null);
              setActiveView('parent');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              handleConfirmedReset();
            }
          }}
          onCancel={() => setPinModalMode(null)}
        />
      )}

      {/* Discreet Offline Indicator for PWA */}
      <OfflineIndicator />
    </div>
  );
}
