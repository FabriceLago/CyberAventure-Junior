import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Compass,
  FlaskConical,
  Layers,
  ShieldCheck,
  Shuffle,
  Clock,
  Sparkles,
  Swords,
  Map,
} from 'lucide-react';
import {
  ETHICAL_CHARTER,
  IMAGES,
  LEARNING_STAGES,
  PLATFORMS,
} from '../content/cyberData';
import {
  CYBER_BELTS,
  DAILY_EXPRESS_CHALLENGES,
  GLOSSARY_TERMS,
  HOME_SECURITY_CHECKLIST,
} from '../content/extraContent';
import { SPECIALTY_BADGES } from '../content/badges';
import { LAB_META, type LabId } from './MiniLabSection';
import { ResilientImage } from './ResilientImage';
import { ReadAloudButton } from './ReadAloudButton';
import type { BeltId, CreationEntry, DuelStats, SessionLogEntry } from '../types/progress';

export type AppView = 'dashboard' | 'parcours' | 'plateformes' | 'labo' | 'atelier' | 'parent';

interface DashboardOverviewProps {
  explorerName: string;
  completedLabs: LabId[];
  completedMilestones: string[];
  triedPlatforms: string[];
  checkedCharterIds: string[];
  checkedHomeIds: string[];
  earnedBelts: BeltId[];
  creations: CreationEntry[];
  duelStats: DuelStats;
  sessionHistory: SessionLogEntry[];
  onNavigate: (view: AppView) => void;
  onLaunchLab: (labId: LabId) => void;
  onSelectPlatform: (platformId: string) => void;
  onOpenGlossary: () => void;
  onOpenDuel: () => void;
  onOpenBelts: () => void;
  onOpenFamilyGames: () => void;
}

export function DashboardOverview({
  explorerName,
  completedLabs,
  completedMilestones,
  triedPlatforms,
  checkedCharterIds,
  checkedHomeIds,
  earnedBelts,
  creations,
  duelStats,
  sessionHistory,
  onNavigate,
  onLaunchLab,
  onSelectPlatform,
  onOpenGlossary,
  onOpenDuel,
  onOpenBelts,
  onOpenFamilyGames,
}: DashboardOverviewProps) {
  const daySeed = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const [dailyIdx, setDailyIdx] = useState(daySeed % DAILY_EXPRESS_CHALLENGES.length);
  const [dailyPicked, setDailyPicked] = useState<number | null>(null);
  const activeDaily = DAILY_EXPRESS_CHALLENGES[dailyIdx];
  const totalMilestones = LEARNING_STAGES.reduce((sum, s) => sum + s.milestones.length, 0);
  const totalPoints =
    LAB_META.length +
    totalMilestones +
    ETHICAL_CHARTER.length +
    HOME_SECURITY_CHECKLIST.length +
    CYBER_BELTS.length;
  const earnedPoints =
    completedLabs.length +
    completedMilestones.length +
    checkedCharterIds.length +
    checkedHomeIds.length +
    earnedBelts.length;
  const overallPct = Math.round((earnedPoints / totalPoints) * 100);
  const earnedBadgesCount = SPECIALTY_BADGES.filter((b) =>
    b.isEarned(completedLabs, checkedCharterIds)
  ).length;
  const highestBelt = [...CYBER_BELTS]
    .reverse()
    .find((b) => earnedBelts.includes(b.id));

  // 4 Skill Pillars computed from all 25 real labs
  const pillars = [
    {
      label: 'Réflexes, Maison & Esprit critique',
      sublabel:
        'Mots de passe, Phishing, URL, 2FA, EXIF, Applis, Wi-Fi, QR, Vrai/Truqué, Info/Intox, Maison Connectée, Sauve l’École, Avatar, Coffre, Cookies, Modérateur',
      done: (
        [
          'password',
          'phishing',
          'url',
          'twofactor',
          'photo',
          'permissions',
          'wifi',
          'qrcode',
          'fakevsreal',
          'infointox',
          'smarthome',
          'story',
          'avatar',
          'backup',
          'cookies',
          'moderator',
        ] as LabId[]
      ).filter((id) => completedLabs.includes(id)).length,
      total: 16,
    },
    {
      label: 'Cryptographie & Secrets',
      sublabel: 'César, AES-GCM HTTPS, SHA-256, Stégano',
      done: (['cipher', 'https', 'sha256', 'stego'] as LabId[]).filter((id) =>
        completedLabs.includes(id)
      ).length,
      total: 4,
    },
    {
      label: 'Logique, Binaire & Défense jeu',
      sublabel: 'Pare-feu Blocs, Faille Bug Bounty, Pixel Art Binaire',
      done: (['firewall', 'bugbounty', 'binary'] as LabId[]).filter((id) =>
        completedLabs.includes(id)
      ).length,
      total: 3,
    },
    {
      label: 'CTF & Terminal Linux',
      sublabel: 'CTF Junior, Mini-Terminal',
      done: (['ctf', 'terminal'] as LabId[]).filter((id) => completedLabs.includes(id)).length,
      total: 2,
    },
  ];

  const nextLab =
    LAB_META.find((lab) => !completedLabs.includes(lab.id)) ?? LAB_META[0];

  const rankLabel =
    overallPct >= 80
      ? 'Maître Cyber Junior'
      : overallPct >= 50
      ? 'Détective du Code'
      : overallPct >= 20
      ? 'Gardien du Bouclier'
      : 'Explorateur Débutant';

  // Radial gauge SVG geometry
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (overallPct / 100) * circumference;

  const starterPlatforms = PLATFORMS.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Clean Welcome & Hero Visual Banner inside Dashboard */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#168061]">
              Suivi pédagogique · Dès 9 ans · Progression locale
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#132620]">
              {explorerName.trim()
                ? `Tableau de bord de ${explorerName.trim()}`
                : 'Tableau de bord CyberAventure Junior'}
            </h1>
            <p className="mt-2.5 text-sm text-[#5A6E66] leading-relaxed max-w-xl">
              Pilotez en douceur son initiation à la cybersécurité : commencez par{' '}
              <strong className="font-semibold text-[#132620]">Interland</strong> et{' '}
              <strong className="font-semibold text-[#132620]">CyberSprinters</strong>, enchaînez
              avec <strong className="font-semibold text-[#132620]">Scratch</strong>,{' '}
              <strong className="font-semibold text-[#132620]">Code.org</strong>,{' '}
              <strong className="font-semibold text-[#132620]">CodeCombat</strong> et{' '}
              <strong className="font-semibold text-[#132620]">Roblox Studio</strong> avant le cap
              HackTheBox au collège.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onLaunchLab(nextLab.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Lancer : {nextLab.shortTitle}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('atelier')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              <span>Séance 15–20 min</span>
            </button>
            <button
              type="button"
              onClick={onOpenFamilyGames}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Map className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              <span>Piège &amp; Chasse QR</span>
            </button>
            <button
              type="button"
              onClick={onOpenDuel}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              <span>Duel &amp; Créations</span>
            </button>
            <button
              type="button"
              onClick={onOpenBelts}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              <span>Cartes &amp; Ceintures</span>
            </button>
            <button
              type="button"
              onClick={onOpenGlossary}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dico Cyber ({GLOSSARY_TERMS.length} mots)</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-[#E2ECE7] bg-[#F3F7F5] h-full min-h-[190px]">
            <ResilientImage
              src={IMAGES.hero}
              alt="Enfant de 9 ans devant un ordinateur explorant des blocs de code et un bouclier numérique"
              fallbackTitle="Atelier ludique de cybersécurité dès 9 ans"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('labo')}
          className="text-left bg-white border border-[#E2ECE7] hover:border-[#B6D9CA] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5A6E66]">Défis Mini-Labo</span>
            <span className="w-8 h-8 rounded-xl bg-[#E6F4EE] text-[#168061] flex items-center justify-center shrink-0">
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[#132620] tabular-nums">
            {completedLabs.length} / {LAB_META.length}
          </p>
          <div className="mt-3 w-full h-1.5 bg-[#EAF2EE] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#168061] rounded-full transition-all duration-200"
              style={{ width: `${Math.round((completedLabs.length / LAB_META.length) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#5A6E66]">Prochain : {nextLab.shortTitle}</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('parcours')}
          className="text-left bg-white border border-[#E2ECE7] hover:border-[#B6D9CA] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5A6E66]">Objectifs Parcours</span>
            <span className="w-8 h-8 rounded-xl bg-[#E6F4EE] text-[#168061] flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[#132620] tabular-nums">
            {completedMilestones.length} / {totalMilestones}
          </p>
          <div className="mt-3 w-full h-1.5 bg-[#EAF2EE] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#229A76] rounded-full transition-all duration-200"
              style={{
                width: `${Math.round((completedMilestones.length / totalMilestones) * 100)}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-[#5A6E66]">4 étapes de 9 à 14+ ans</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('plateformes')}
          className="text-left bg-white border border-[#E2ECE7] hover:border-[#B6D9CA] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5A6E66]">Plateformes testées</span>
            <span className="w-8 h-8 rounded-xl bg-[#E6F4EE] text-[#168061] flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[#132620] tabular-nums">
            {triedPlatforms.length} / {PLATFORMS.length}
          </p>
          <div className="mt-3 w-full h-1.5 bg-[#EAF2EE] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3BB28C] rounded-full transition-all duration-200"
              style={{ width: `${Math.round((triedPlatforms.length / PLATFORMS.length) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#5A6E66]">Interland, Scratch, CodeCombat…</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('parent')}
          className="text-left bg-white border border-[#E2ECE7] hover:border-[#B6D9CA] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5A6E66]">Sécurité maison</span>
            <span className="w-8 h-8 rounded-xl bg-[#E6F4EE] text-[#168061] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[#132620] tabular-nums">
            {checkedHomeIds.length} / {HOME_SECURITY_CHECKLIST.length}
          </p>
          <div className="mt-3 w-full h-1.5 bg-[#EAF2EE] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#168061] rounded-full transition-all duration-200"
              style={{
                width: `${Math.round(
                  (checkedHomeIds.length / HOME_SECURITY_CHECKLIST.length) * 100
                )}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-[#5A6E66]">
            Charte éthique : {checkedCharterIds.length}/{ETHICAL_CHARTER.length}
          </p>
        </button>
      </div>

      {/* Daily Express 2-Minute Challenge Card */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#E6F4EE] text-[#168061] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#132620]">
                Défi Express du Jour · {activeDaily.theme}
              </h2>
              <p className="text-xs text-[#5A6E66]">
                Une mini-énigme de 2 minutes à résoudre ensemble dès l’ouverture
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ReadAloudButton
              compact
              text={`Défi express du jour, ${activeDaily.theme}. ${activeDaily.question}`}
            />
            <button
              type="button"
              onClick={() => {
                setDailyIdx((prev) => (prev + 1) % DAILY_EXPRESS_CHALLENGES.length);
                setDailyPicked(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#168061] hover:bg-[#E6F4EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Autre défi express</span>
            </button>
          </div>
        </div>

        <p className="text-sm font-medium text-[#132620] leading-relaxed">{activeDaily.question}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {activeDaily.options.map((opt, idx) => {
            const isPicked = dailyPicked === idx;
            const isRight = idx === activeDaily.correctIndex;
            const showResult = dailyPicked !== null;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setDailyPicked(idx)}
                className={`p-3.5 rounded-xl border text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                  showResult && isRight
                    ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45] font-semibold'
                    : showResult && isPicked && !isRight
                    ? 'bg-[#FEF3F2] border-[#F04438] text-[#912018]'
                    : 'bg-[#F7FAF8] border-[#DCE8E2] text-[#132620] hover:bg-[#EDF5F1]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {dailyPicked !== null && (
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#EDF3EF]">
            <p
              className={`text-xs leading-relaxed ${
                dailyPicked === activeDaily.correctIndex
                  ? 'text-[#0F5C45] font-semibold'
                  : 'text-[#912018]'
              }`}
              role="status"
            >
              {dailyPicked === activeDaily.correctIndex
                ? activeDaily.explanation
                : `Presque ! La bonne réponse était en vert : ${activeDaily.explanation}`}
            </p>
            <button
              type="button"
              onClick={() => onLaunchLab(activeDaily.recommendedLabId)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
            >
              <span>Jouer : {activeDaily.recommendedLabLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Main Analytics Row: 4-Pillar Mastery Chart + Radial Progress Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Mastery Analytics Chart */}
        <div className="lg:col-span-7 bg-white border border-[#E2ECE7] rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#132620]">
                Progression par pilier de cybersécurité
              </h2>
              <p className="text-xs text-[#5A6E66] mt-0.5">
                Calculée en direct à partir des {LAB_META.length} défis validés dans le Mini-Labo
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('labo')}
              className="text-xs font-semibold text-[#168061] hover:text-[#0F5C45] cursor-pointer whitespace-nowrap shrink-0"
            >
              Voir les {LAB_META.length} défis
            </button>
          </div>

          <div className="space-y-4">
            {pillars.map((pillar) => {
              const pct = Math.round((pillar.done / pillar.total) * 100);
              return (
                <div key={pillar.label} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-[#132620]">{pillar.label}</span>
                      <span className="text-[#5A6E66]"> · {pillar.sublabel}</span>
                    </div>
                    <span className="font-mono font-semibold text-[#168061] tabular-nums shrink-0">
                      {pillar.done}/{pillar.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#EDF4F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#168061] to-[#46B891] transition-all duration-300"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#EDF3EF] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A6E66]">
            <span>
              Conseil du moment : 2 séances de 15 à 20 min par semaine suffisent à 9 ans.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('parcours')}
              className="font-semibold text-[#168061] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Ouvrir la carte des 4 îles
            </button>
          </div>
        </div>

        {/* Right: Radial Score & Next Step Card */}
        <div className="lg:col-span-5 bg-white border border-[#E2ECE7] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-lg font-bold text-[#132620]">Avancement global</h2>
            <p className="text-xs text-[#5A6E66] mt-0.5">
              Défis, ceintures, objectifs du parcours, charte éthique et réglages maison
            </p>
          </div>

          <div className="flex items-center gap-6 py-2">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#E7F2EC"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#168061"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-bold text-[#132620] tabular-nums">
                  {overallPct}%
                </span>
                <span className="text-[11px] text-[#5A6E66] tabular-nums">
                  {earnedPoints}/{totalPoints}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <p className="text-xs text-[#5A6E66]">Niveau actuel</p>
              <p className="font-display text-lg font-bold text-[#132620]">{rankLabel}</p>
              <p className="text-xs font-semibold text-[#168061] tabular-nums">
                Ceintures Cyber : {earnedBelts.length}/{CYBER_BELTS.length}
                {highestBelt ? ` · ${highestBelt.name}` : ' · À passer'}
              </p>
              <p className="text-xs text-[#5A6E66] leading-relaxed">
                Passez les 5 ceintures (Blanche à Noire) puis imprimez son diplôme personnalisé.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenBelts}
              className="w-full py-2.5 px-3 text-xs font-semibold text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors cursor-pointer"
            >
              Ceintures &amp; Kit A4
            </button>
            <button
              type="button"
              onClick={() => onNavigate('parent')}
              className="w-full py-2.5 px-3 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors cursor-pointer"
            >
              Diplôme &amp; charte
            </button>
          </div>
        </div>
      </div>

      {/* 14-Day Session Rhythm & Family Activity Tracker */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#132620]">
              Rythme des séances (14 derniers jours)
            </h2>
            <p className="text-xs text-[#5A6E66] mt-0.5">
              Objectif conseillé à 9 ans : 2 séances courtes de 15 à 20 min par semaine
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs tabular-nums">
            <span className="text-[#5A6E66]">
              Séances : <strong className="text-[#168061]">{sessionHistory.length}</strong>
            </span>
            <span className="text-[#5A6E66]">
              Créations : <strong className="text-[#132620]">{creations.length}</strong>
            </span>
            <span className="text-[#5A6E66]">
              Duels : <strong className="text-[#132620]">{duelStats.gamesPlayed}</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
          {Array.from({ length: 14 }, (_, idx) => {
            const date = new Date();
            date.setDate(date.getDate() - (13 - idx));
            const iso = date.toISOString().slice(0, 10);
            const daySessions = sessionHistory.filter((s) => s.dateIso === iso);
            const active = daySessions.length > 0;
            const dayNum = date.getDate();
            const weekday = date
              .toLocaleDateString('fr-FR', { weekday: 'short' })
              .replace('.', '')
              .slice(0, 2);

            return (
              <div
                key={iso}
                title={
                  active
                    ? `${iso} : ${daySessions.map((s) => `${s.title} (${s.minutes} min)`).join(', ')}`
                    : `${iso} : aucune séance enregistrée`
                }
                className={`rounded-xl border p-2 text-center transition-colors ${
                  active
                    ? 'bg-[#168061] border-[#168061] text-white'
                    : 'bg-[#F7FAF8] border-[#E2ECE7] text-[#5A6E66]'
                }`}
              >
                <p className="text-[10px] uppercase opacity-80">{weekday}</p>
                <p className="mt-0.5 font-mono text-xs font-bold tabular-nums">{dayNum}</p>
              </div>
            );
          })}
        </div>

        {sessionHistory.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EDF3EF] text-xs text-[#5A6E66]">
            <span>
              Dernière séance :{' '}
              <strong className="text-[#132620]">{sessionHistory[0].title}</strong> (
              {sessionHistory[0].minutes} min · {sessionHistory[0].dateIso})
            </span>
            <button
              type="button"
              onClick={() => onNavigate('atelier')}
              className="font-semibold text-[#168061] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Lancer une nouvelle séance
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EDF3EF] text-xs text-[#5A6E66]">
            <span>
              Aucune séance enregistrée pour le moment : démarrez le minuteur 15 min dans l’Atelier !
            </span>
            <button
              type="button"
              onClick={() => onNavigate('atelier')}
              className="font-semibold text-[#168061] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Ouvrir le minuteur 15–20 min
            </button>
          </div>
        )}
      </div>

      {/* Specialty Badges Panel */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#132620]">Badges de spécialité</h2>
            <p className="text-xs text-[#5A6E66] mt-0.5">
              Débloqués automatiquement en combinant les défis du Mini-Labo et la Charte éthique
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums">
            {earnedBadgesCount} / {SPECIALTY_BADGES.length} débloqués
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SPECIALTY_BADGES.map((badge) => {
            const earned = badge.isEarned(completedLabs, checkedCharterIds);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 flex items-start gap-3.5 transition-colors ${
                  earned
                    ? 'bg-[#E6F4EE]/60 border-[#B6D9CA]'
                    : 'bg-[#F7FAF8] border-[#E2ECE7]'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    earned
                      ? 'bg-[#168061] text-white'
                      : 'bg-white border border-[#DCE8E2] text-[#8CA098]'
                  }`}
                  aria-hidden="true"
                >
                  <Award className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#132620] truncate">{badge.title}</p>
                    <span
                      className={`text-[11px] font-semibold shrink-0 ${
                        earned ? 'text-[#168061]' : 'text-[#5A6E66]'
                      }`}
                    >
                      {earned ? 'Débloqué' : 'En cours'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5A6E66] leading-relaxed">{badge.description}</p>
                  <p className="mt-1.5 text-[11px] font-medium text-[#0F5C45]">
                    {badge.requirementLabel}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Data Monitoring Row: Starter Platforms Table + Quick Mini-Labo Launcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Compact Platforms Monitoring Table */}
        <div className="lg:col-span-7 bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#132620]">
                Plateformes clés pour démarrer dès 9 ans
              </h2>
              <p className="text-xs text-[#5A6E66] mt-0.5">
                Cliquez sur une ligne pour consulter la mission et les réglages parentaux
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('plateformes')}
              className="text-xs font-semibold text-[#168061] hover:text-[#0F5C45] cursor-pointer whitespace-nowrap shrink-0"
            >
              Tout voir (9)
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2ECE7] text-[11px] font-semibold text-[#5A6E66]">
                  <th className="py-2.5 pr-3">Plateforme</th>
                  <th className="py-2.5 px-3">Âge</th>
                  <th className="py-2.5 px-3">Étape</th>
                  <th className="py-2.5 pl-3 text-right">État</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EF] text-xs">
                {starterPlatforms.map((platform) => {
                  const isTried = triedPlatforms.includes(platform.id);
                  return (
                    <tr
                      key={platform.id}
                      onClick={() => onSelectPlatform(platform.id)}
                      className="hover:bg-[#F5FAF7] transition-colors cursor-pointer"
                    >
                      <td className="py-3 pr-3 font-semibold text-[#132620]">
                        {platform.name}
                        <span className="block font-normal text-[11px] text-[#5A6E66]">
                          {platform.categoryLabel} · {platform.pricing}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#5A6E66] tabular-nums whitespace-nowrap">
                        {platform.ageRange}
                      </td>
                      <td className="py-3 px-3 text-[#5A6E66] tabular-nums whitespace-nowrap">
                        Île {platform.stageNumber}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            isTried ? 'text-[#168061]' : 'text-[#5A6E66]'
                          }`}
                        >
                          {isTried ? 'Testé' : 'À explorer'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quick Mini-Labo Missions List */}
        <div className="lg:col-span-5 bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#132620]">Accès rapide Mini-Labo</h2>
              <p className="text-xs text-[#5A6E66] mt-0.5">
                {LAB_META.length} défis jouables sans création de compte
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums">
              {completedLabs.length}/{LAB_META.length}
            </span>
          </div>

          <div className="divide-y divide-[#EDF3EF]">
            {LAB_META.map((lab, idx) => {
              const done = completedLabs.includes(lab.id);
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => onLaunchLab(lab.id)}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5FAF7] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] text-[#5A6E66] tabular-nums w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-medium text-[#132620] truncate">
                      {lab.shortTitle}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 ${
                      done ? 'text-[#168061]' : 'text-[#5A6E66]'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{done ? 'Réussi' : 'Jouer'}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
