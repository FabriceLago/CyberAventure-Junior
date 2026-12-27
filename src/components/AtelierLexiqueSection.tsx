import { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  BookOpen,
  Wrench,
  RotateCw,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Shuffle,
  ArrowRight,
  Search,
  Swords,
  Award,
} from 'lucide-react';
import {
  GLOSSARY_TERMS,
  GUIDED_PROJECTS,
  SHORT_SESSIONS,
  type GlossaryTerm,
  type ShortSessionPreset,
} from '../content/extraContent';
import type { LabId } from './MiniLabSection';
import { ParentChildDuelCard } from './ParentChildDuelCard';
import { CreationsLogCard } from './CreationsLogCard';
import { CyberBeltsCard } from './CyberBeltsCard';
import { PrintableKitCard } from './PrintableKitCard';
import { TrapParentCard } from './TrapParentCard';
import { TreasureHuntCard } from './TreasureHuntCard';
import { SuperPowersAlbumCard } from './SuperPowersAlbumCard';
import { ReadAloudButton } from './ReadAloudButton';
import { playTimerDoneChime } from '../utils/kidAudio';
import type { BeltId, CreationEntry, DuelStats, SessionLogEntry } from '../types/progress';

export type AtelierTab = 'projets' | 'seance' | 'famille' | 'lexique' | 'duel' | 'ceintures';

const SCREEN_FREE_BREAK_MISSIONS = [
  {
    title: 'Chasse aux appareils dans le salon (2 min)',
    task: 'Levez-vous et comptez ensemble combien d’objets connectés se trouvent dans la pièce (box, TV, console, téléphone…).',
  },
  {
    title: 'Défi phrase secrète en mouvement',
    task: 'Choisissez 4 objets visibles autour de vous dans la pièce pour inventer à voix haute une phrase de passe rigolote et incassable !',
  },
  {
    title: 'Le jeu du cadenas HTTPS en 20 secondes',
    task: 'L’enfant explique à papa ou maman, sans écran, la différence entre une carte postale (HTTP) et un coffre fermé (HTTPS).',
  },
  {
    title: 'Chuchotement en code César +1',
    task: 'Éloignez-vous de l’écran : chuchote un mot simple de 3 lettres décalé de +1 (ex. « AMI » → « BNJ ») et laisse ton parent deviner !',
  },
  {
    title: 'Pause yeux au loin + étirements (règle 20-20-20)',
    task: 'Regardez par la fenêtre un point au loin pendant 20 secondes, étirez les bras vers le plafond et buvez un grand verre d’eau.',
  },
];

interface AtelierLexiqueSectionProps {
  onLaunchLab: (labId: LabId) => void;
  initialTab?: AtelierTab;
  explorerName?: string;
  soundEnabled: boolean;
  completedLabs: LabId[];
  creations: CreationEntry[];
  onAddCreation: (entry: CreationEntry) => void;
  onRemoveCreation: (id: string) => void;
  duelStats: DuelStats;
  onRecordDuelResult: (childScore: number, parentScore: number) => void;
  sessionHistory: SessionLogEntry[];
  onLogSession: (title: string, minutes: number) => void;
  earnedBelts: BeltId[];
  onEarnBelt: (beltId: BeltId) => void;
}

export function AtelierLexiqueSection({
  onLaunchLab,
  initialTab = 'seance',
  explorerName,
  soundEnabled,
  completedLabs,
  creations,
  onAddCreation,
  onRemoveCreation,
  duelStats,
  onRecordDuelResult,
  sessionHistory,
  onLogSession,
  earnedBelts,
  onEarnBelt,
}: AtelierLexiqueSectionProps) {
  const [activeTab, setActiveTab] = useState<AtelierTab>(initialTab);
  const [familySubTab, setFamilySubTab] = useState<'trap' | 'hunt'>('trap');
  const [breakMissionIdx, setBreakMissionIdx] = useState(0);
  const [showBreakCard, setShowBreakCard] = useState(false);
  const [sessionLoggedMsg, setSessionLoggedMsg] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState(GUIDED_PROJECTS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [glossaryFilter, setGlossaryFilter] = useState<'Tous' | GlossaryTerm['category']>('Tous');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [quizMode, setQuizMode] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizRevealed, setQuizRevealed] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const [sessionTheme, setSessionTheme] = useState<'all' | ShortSessionPreset['theme']>('all');
  const [sessionIdx, setSessionIdx] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState<15 | 20>(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const matchingSessions =
    sessionTheme === 'all'
      ? SHORT_SESSIONS
      : SHORT_SESSIONS.filter((s) => s.theme === sessionTheme);
  const activeSession = matchingSessions[sessionIdx % matchingSessions.length] ?? SHORT_SESSIONS[0];

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      setShowBreakCard(true);
      playTimerDoneChime(soundEnabled);
      onLogSession(activeSession.title, durationMinutes);
      setSessionLoggedMsg('Séance enregistrée ! Place à la mini-mission hors écran ci-dessous.');
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft, soundEnabled, onLogSession, activeSession.title, durationMinutes]);

  const handleSelectDuration = (mins: 15 | 20) => {
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
    setTimerRunning(false);
  };

  const handleNextSession = () => {
    setSessionIdx((prev) => (prev + 1) % matchingSessions.length);
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const selectedProject =
    GUIDED_PROJECTS.find((p) => p.id === selectedProjectId) ?? GUIDED_PROJECTS[0];

  const normalizedQuery = glossaryQuery.trim().toLowerCase();
  const filteredTerms = GLOSSARY_TERMS.filter((t) => {
    const matchesCat = glossaryFilter === 'Tous' || t.category === glossaryFilter;
    const matchesSearch =
      normalizedQuery.length === 0 ||
      t.term.toLowerCase().includes(normalizedQuery) ||
      t.analogyTitle.toLowerCase().includes(normalizedQuery) ||
      t.simpleDefinition.toLowerCase().includes(normalizedQuery);
    return matchesCat && matchesSearch;
  });

  const currentQuizTerm = GLOSSARY_TERMS[quizIndex];

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked in iframe
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 no-print">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#168061] tracking-wide">
            Fiches prêtes à l’emploi · Séances, Ceintures, Kit A4, Duel &amp; Lexique
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#132620]">
            Atelier, Ceintures Cyber, Kit papier &amp; Duel
          </h1>
          <p className="mt-2.5 text-sm text-[#5A6E66] leading-relaxed">
            Minuteur 15–20 min, passage de Ceintures Cyber avec Kit A4 à découper, duel Parent vs
            Enfant, fiches Scratch/Roblox et lexique illustré avec lecture vocale.
          </p>
        </div>

        {/* 6-Tab Segmented Switcher */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl self-start lg:self-auto"
          role="tablist"
          aria-label="Choisir une vue dans l’Atelier"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'seance'}
            onClick={() => setActiveTab('seance')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'seance'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Séance 15 min</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'famille'}
            onClick={() => setActiveTab('famille')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'famille'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Piège &amp; Chasse</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ceintures'}
            onClick={() => setActiveTab('ceintures')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'ceintures'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cartes &amp; Ceintures</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'duel'}
            onClick={() => setActiveTab('duel')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'duel'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            <Swords className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Duel &amp; Créations</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'projets'}
            onClick={() => setActiveTab('projets')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'projets'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Projets (4)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lexique'}
            onClick={() => setActiveTab('lexique')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'lexique'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lexique ({GLOSSARY_TERMS.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'seance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Session Plan Card */}
          <div className="lg:col-span-7 bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3F7F5] rounded-lg">
                {[
                  { id: 'all', label: 'Tous thèmes' },
                  { id: 'decouverte', label: 'Découverte 9 ans' },
                  { id: 'logique', label: 'Logique & Scratch' },
                  { id: 'code', label: 'CodeCombat & Roblox' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSessionTheme(opt.id as 'all' | ShortSessionPreset['theme']);
                      setSessionIdx(0);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sessionTheme === opt.id
                        ? 'bg-white text-[#132620] shadow-xs font-semibold'
                        : 'text-[#5A6E66] hover:text-[#132620]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleNextSession}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#168061] hover:bg-[#E6F4EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Autre séance</span>
              </button>
            </div>

            <div>
              <p className="text-xs text-[#5A6E66]">
                {activeSession.themeLabel} · Format court ({durationMinutes} min)
              </p>
              <h2 className="mt-1.5 text-xl font-bold text-[#132620]">{activeSession.title}</h2>
            </div>

            <div className="divide-y divide-[#EDF3EF] border-y border-[#EDF3EF]">
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#168061]">
                    01. Échauffement dans le Mini-Labo
                  </p>
                  <p className="mt-1 text-sm text-[#132620]">{activeSession.labLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchLab(activeSession.labId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                >
                  <span>Ouvrir ce défi</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="py-4">
                <p className="text-xs font-semibold text-[#132620]">
                  02. Exploration sur une plateforme (10 min)
                </p>
                <p className="mt-1 text-sm text-[#2A3E36] leading-relaxed">
                  {activeSession.platformActivity}
                </p>
              </div>

              <div className="py-4">
                <p className="text-xs font-semibold text-[#0F5C45]">
                  03. Question sans écran pour conclure (2 min)
                </p>
                <p className="mt-1 text-sm text-[#2A3E36] leading-relaxed">
                  {activeSession.unpluggedQuestion}
                </p>
              </div>
            </div>
          </div>

          {/* Gentle Screen-Time Countdown Timer */}
          <aside className="lg:col-span-5 bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#168061]">Minuteur doux temps d’écran</p>
              <h2 className="mt-1.5 text-lg font-bold text-[#132620]">
                Encadrer la séance sans friction
              </h2>
              <p className="mt-1 text-xs text-[#5A6E66] leading-relaxed">
                Annoncer la durée dès le départ aide votre fils à rester concentré et à fermer
                l’ordinateur avec le sourire quand le temps est écoulé.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#F3F7F5] rounded-lg">
              <button
                type="button"
                onClick={() => handleSelectDuration(15)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  durationMinutes === 15
                    ? 'bg-white text-[#132620] shadow-xs'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                15 minutes
              </button>
              <button
                type="button"
                onClick={() => handleSelectDuration(20)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  durationMinutes === 20
                    ? 'bg-white text-[#132620] shadow-xs'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                20 minutes
              </button>
            </div>

            <div className="p-6 rounded-xl bg-[#F3F7F5] border border-[#E2ECE7] text-center space-y-3">
              <p className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-[#132620] tabular-nums">
                {formatTime(secondsLeft)}
              </p>
              {/* 3-phase visual progress bar */}
              <div className="w-full h-2 rounded-full bg-[#DCE8E2] overflow-hidden">
                <div
                  className="h-full bg-[#168061] transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(((durationMinutes * 60 - secondsLeft) / (durationMinutes * 60)) * 100)
                    )}%`,
                  }}
                />
              </div>
              <p className="text-xs text-[#5A6E66]">
                {secondsLeft === 0
                  ? 'Séance terminée ! Place à la pause hors écran ci-dessous.'
                  : timerRunning
                  ? secondsLeft > (durationMinutes - 3) * 60
                    ? 'Phase 1/3 : Échauffement Mini-Labo…'
                    : secondsLeft > 2 * 60
                    ? 'Phase 2/3 : Exploration & défi en cours…'
                    : 'Phase 3/3 : 2 dernières minutes, on prépare la discussion !'
                  : 'Prêt à démarrer la séance (3 étapes + pause hors écran)'}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTimerRunning((prev) => !prev)}
                disabled={secondsLeft === 0}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Démarrer</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(durationMinutes * 60);
                  setShowBreakCard(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            </div>

            {/* Automatic / On-Demand Screen-Free Active Break Mission */}
            <div className="p-4 rounded-xl bg-[#E6F4EE]/70 border border-[#B6D9CA] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#0F5C45]">
                  {showBreakCard ? 'Pause active hors écran !' : 'Mission pause fin de séance'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowBreakCard(true);
                    setBreakMissionIdx((prev) => (prev + 1) % SCREEN_FREE_BREAK_MISSIONS.length);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#168061] hover:text-[#0F5C45] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Shuffle className="w-3 h-3" aria-hidden="true" />
                  <span>Autre pause</span>
                </button>
              </div>
              <p className="text-xs font-semibold text-[#132620]">
                {SCREEN_FREE_BREAK_MISSIONS[breakMissionIdx].title}
              </p>
              <p className="text-xs text-[#2A3E36] leading-relaxed">
                {SCREEN_FREE_BREAK_MISSIONS[breakMissionIdx].task}
              </p>
            </div>

            <div className="pt-4 border-t border-[#EDF3EF] space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#5A6E66]">
                  Séances enregistrées :{' '}
                  <strong className="text-[#132620] tabular-nums">{sessionHistory.length}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onLogSession(activeSession.title, durationMinutes);
                    setShowBreakCard(true);
                    playTimerDoneChime(soundEnabled);
                    setSessionLoggedMsg(`Séance « ${activeSession.title} » ajoutée au suivi !`);
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#168061] hover:text-[#0F5C45] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Valider la séance</span>
                </button>
              </div>
              {sessionLoggedMsg && (
                <p role="status" className="text-xs font-semibold text-[#0F5C45]">
                  {sessionLoggedMsg}
                </p>
              )}
            </div>
          </aside>
        </div>
      )}

      {activeTab === 'projets' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2.5" role="tablist" aria-label="Choisir un projet">
            {GUIDED_PROJECTS.map((project, idx) => {
              const isSelected = project.id === selectedProject.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedProjectId(project.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                    isSelected
                      ? 'bg-white border-[#168061] ring-1 ring-[#168061]/20'
                      : 'bg-white border-[#E2ECE7] hover:border-[#B6D9CA]'
                  }`}
                >
                  <p className="text-xs text-[#5A6E66] tabular-nums">
                    0{idx + 1}. {project.platform} · {project.duration}
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-[#132620]">
                    {project.title}
                  </p>
                  <p className="mt-1 text-xs text-[#168061] font-medium">{project.cyberConcept}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6">
            <div>
              <p className="text-xs text-[#5A6E66] tabular-nums">
                {selectedProject.platform} · {selectedProject.difficulty} · {selectedProject.duration}
              </p>
              <h2 className="mt-2 text-xl font-bold text-[#132620]">{selectedProject.title}</h2>
              <p className="mt-2 text-sm text-[#2A3E36] leading-relaxed">
                {selectedProject.summary}
              </p>
            </div>

            <div className="pt-5 border-t border-[#EDF3EF]">
              <h3 className="text-sm font-semibold text-[#132620]">Étapes à suivre ensemble</h3>
              <ol className="mt-3 space-y-2.5 text-sm text-[#2A3E36]">
                {selectedProject.steps.map((step, i) => (
                  <li key={step} className="flex items-start gap-3 leading-relaxed">
                    <span className="font-mono text-xs font-semibold text-[#168061] mt-0.5 tabular-nums shrink-0">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl overflow-hidden border border-[#E2ECE7]">
              <div className="px-4 py-2.5 bg-[#F3F7F5] border-b border-[#E2ECE7] flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#132620]">
                  {selectedProject.codeLabel}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(selectedProject.id, selectedProject.codeSnippet)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#132620] hover:text-[#168061] px-2.5 py-1 rounded-md hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedId === selectedProject.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
                      <span className="text-[#168061]">Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 bg-[#132620] text-[#E6F4EE] font-mono text-xs overflow-x-auto leading-relaxed">
                <code>{selectedProject.codeSnippet}</code>
              </pre>
            </div>

            <div className="pt-5 border-t border-[#EDF3EF]">
              <p className="text-xs font-semibold text-[#168061]">
                Le lien avec la vraie cybersécurité
              </p>
              <p className="mt-1.5 text-sm text-[#2A3E36] leading-relaxed">
                {selectedProject.whyItMatters}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'lexique' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-lg">
                {(['Tous', 'Sécurité', 'Internet', 'Code'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setGlossaryFilter(cat);
                      setQuizMode(false);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      glossaryFilter === cat && !quizMode
                        ? 'bg-white text-[#132620] shadow-xs font-semibold'
                        : 'text-[#5A6E66] hover:text-[#132620]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {!quizMode && (
                <div className="relative">
                  <Search
                    className="w-3.5 h-3.5 text-[#5A6E66] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={glossaryQuery}
                    onChange={(e) => setGlossaryQuery(e.target.value)}
                    placeholder="Chercher un mot (cookie, Wi-Fi…)"
                    aria-label="Chercher un mot dans le dictionnaire junior"
                    className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#DCE8E2] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061] w-56"
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setQuizMode((prev) => !prev);
                setQuizRevealed(false);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                quizMode
                  ? 'bg-[#168061] border-[#168061] text-white'
                  : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#F3F7F5]'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{quizMode ? 'Retour à la liste' : 'Mode Quiz express à voix haute'}</span>
            </button>
          </div>

          {quizMode ? (
            <div className="max-w-2xl mx-auto bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between text-xs text-[#5A6E66] tabular-nums">
                <span>
                  Carte {quizIndex + 1} / {GLOSSARY_TERMS.length} · {currentQuizTerm.category}
                </span>
                <span>Question orale parent-enfant</span>
              </div>

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#168061]">
                    Demande à ton fils d’expliquer avec ses propres mots :
                  </p>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#132620]">
                    {currentQuizTerm.term}
                  </h2>
                </div>
                <ReadAloudButton
                  compact
                  text={
                    quizRevealed
                      ? `${currentQuizTerm.term}. Comme ${currentQuizTerm.analogyTitle}. ${currentQuizTerm.simpleDefinition}`
                      : `Peux-tu expliquer ce que veut dire ${currentQuizTerm.term} ?`
                  }
                />
              </div>

              {quizRevealed ? (
                <div className="p-4 rounded-xl bg-[#E6F4EE]/70 border border-[#B6D9CA] space-y-2">
                  <p className="text-sm font-semibold text-[#0F5C45]">
                    Analogie : {currentQuizTerm.analogyTitle}
                  </p>
                  <p className="text-sm text-[#132620] leading-relaxed">
                    {currentQuizTerm.simpleDefinition}
                  </p>
                  <p className="text-xs text-[#5A6E66]">
                    Exemple concret : {currentQuizTerm.realExample}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#5A6E66]">
                  Laissez-le deviner l’analogie, puis révélez la réponse !
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setQuizRevealed((prev) => !prev)}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {quizRevealed ? 'Masquer la réponse' : 'Voir l’analogie'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizIndex((prev) => (prev + 1) % GLOSSARY_TERMS.length);
                    setQuizRevealed(false);
                  }}
                  className="px-4 py-2.5 text-xs font-semibold text-[#168061] hover:bg-[#E6F4EE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Carte suivante
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredTerms.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5A6E66]">
                      <span>{item.category}</span>
                      {item.relatedLab && item.relatedLabId && (
                        <button
                          type="button"
                          onClick={() => onLaunchLab(item.relatedLabId!)}
                          className="font-semibold text-[#168061] hover:text-[#0F5C45] cursor-pointer"
                        >
                          Tester : {item.relatedLab} →
                        </button>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-[#132620]">{item.term}</h2>
                      <ReadAloudButton
                        compact
                        text={`${item.term}. Comme ${item.analogyTitle}. ${item.simpleDefinition}`}
                      />
                    </div>
                    <p className="text-sm font-semibold text-[#168061]">
                      Comme : {item.analogyTitle}
                    </p>
                    <p className="text-sm text-[#2A3E36] leading-relaxed">
                      {item.simpleDefinition}
                    </p>
                  </div>
                  <p className="text-xs text-[#5A6E66] pt-2.5 border-t border-[#EDF3EF]">
                    Exemple : {item.realExample}
                  </p>
                </article>
              ))}
              {filteredTerms.length === 0 && (
                <p className="text-sm text-[#5A6E66] col-span-full py-6 text-center">
                  Aucun mot ne correspond à « {glossaryQuery} ». Essaie un autre mot-clé !
                </p>
              )}
            </div>
          )}
        </div>
      )}
      {activeTab === 'duel' && (
        <div className="space-y-6">
          <ParentChildDuelCard
            explorerName={explorerName}
            duelStats={duelStats}
            soundEnabled={soundEnabled}
            onRecordDuelResult={onRecordDuelResult}
          />
          <CreationsLogCard
            creations={creations}
            onAddCreation={onAddCreation}
            onRemoveCreation={onRemoveCreation}
          />
        </div>
      )}
      {activeTab === 'famille' && (
        <div className="space-y-5">
          <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl no-print">
            <button
              type="button"
              onClick={() => setFamilySubTab('trap')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                familySubTab === 'trap'
                  ? 'bg-white text-[#132620] shadow-xs'
                  : 'text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              Atelier « Piège ton parent ! »
            </button>
            <button
              type="button"
              onClick={() => setFamilySubTab('hunt')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                familySubTab === 'hunt'
                  ? 'bg-white text-[#132620] shadow-xs'
                  : 'text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              Chasse au trésor maison (A4)
            </button>
          </div>

          {familySubTab === 'trap' ? (
            <TrapParentCard explorerName={explorerName} soundEnabled={soundEnabled} />
          ) : (
            <TreasureHuntCard explorerName={explorerName} soundEnabled={soundEnabled} />
          )}
        </div>
      )}
      {activeTab === 'ceintures' && (
        <div className="space-y-6">
          <SuperPowersAlbumCard
            explorerName={explorerName}
            completedLabs={completedLabs}
            onLaunchLab={onLaunchLab}
          />
          <div className="no-print">
            <CyberBeltsCard
              earnedBelts={earnedBelts}
              soundEnabled={soundEnabled}
              onEarnBelt={onEarnBelt}
            />
          </div>
          <PrintableKitCard explorerName={explorerName} earnedBelts={earnedBelts} />
        </div>
      )}
    </section>
  );
}
