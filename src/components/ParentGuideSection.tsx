import { useState } from 'react';
import {
  Check,
  ShieldCheck,
  Printer,
  ArrowRight,
  Award,
  Download,
  Upload,
  Lock,
  Unlock,
  Users,
  Plus,
  Trash2,
  FileText,
} from 'lucide-react';
import {
  ETHICAL_CHARTER,
  FOUR_WEEK_PLAN,
  HTB_COMPARISON,
  IMAGES,
} from '../content/cyberData';
import { CYBER_BELTS, HOME_SECURITY_CHECKLIST, UNPLUGGED_CARDS } from '../content/extraContent';
import { SPECIALTY_BADGES } from '../content/badges';
import { ResilientImage } from './ResilientImage';
import { LAB_META, type LabId } from './MiniLabSection';
import { ParentAccountSecurityCard } from './ParentAccountSecurityCard';
import type { ChildProfile, StoredProgress } from '../types/progress';
import { hashPinSha256 } from '../utils/kidAudio';

interface ParentGuideSectionProps {
  checkedCharterIds: string[];
  onToggleCharter: (id: string) => void;
  checkedHomeIds: string[];
  onToggleHomeCheck: (id: string) => void;
  explorerName: string;
  onExplorerNameChange: (name: string) => void;
  completedLabs: LabId[];
  currentProgress: StoredProgress;
  onApplyServerProgress: (serverProgress: Partial<StoredProgress>) => void;
  onAuthSessionChange: (state: { authenticated: boolean; csrfToken: string | null }) => void;
  onExportProgress: () => void;
  onImportProgress: (file: File) => Promise<{ ok: boolean; message: string }>;
  parentPinEnabled: boolean;
  onSetParentPinHash: (hash: string | null) => void;
  onLockParentSpace: () => void;
  profiles: ChildProfile[];
  activeProfileId: string;
  onSwitchProfile: (id: string) => void;
  onAddProfile: (name: string) => void;
  onDeleteProfile: (id: string) => void;
}

export function ParentGuideSection({
  checkedCharterIds,
  onToggleCharter,
  checkedHomeIds,
  onToggleHomeCheck,
  explorerName,
  onExplorerNameChange,
  completedLabs,
  currentProgress,
  onApplyServerProgress,
  onAuthSessionChange,
  onExportProgress,
  onImportProgress,
  parentPinEnabled,
  onSetParentPinHash,
  onLockParentSpace,
  profiles,
  activeProfileId,
  onSwitchProfile,
  onAddProfile,
  onDeleteProfile,
}: ParentGuideSectionProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const [showCardTip, setShowCardTip] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [newPin, setNewPin] = useState('');
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);
  const [newChildName, setNewChildName] = useState('');

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setPinFeedback('Choisissez exactement 4 chiffres (ex. 2580).');
      return;
    }
    const hash = await hashPinSha256(newPin);
    onSetParentPinHash(hash);
    setNewPin('');
    setPinFeedback('Code PIN parent activé (stocké sous forme d’empreinte SHA-256).');
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newChildName.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 24);
    if (!cleaned) return;
    onAddProfile(cleaned);
    setNewChildName('');
  };

  const allCharterChecked = checkedCharterIds.length === ETHICAL_CHARTER.length;
  const activeCard = UNPLUGGED_CARDS[cardIndex];
  const displayName = explorerName.trim() || 'Cyber-Explorateur Junior';
  const todayLabel = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const earnedBadgesCount = SPECIALTY_BADGES.filter((b) =>
    b.isEarned(completedLabs, checkedCharterIds)
  ).length;

  const handlePrintDiploma = () => {
    window.print();
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await onImportProgress(file);
    setImportFeedback(result);
    e.target.value = '';
  };

  return (
    <section className="space-y-8">
      {/* Intro + 4-Week Starter Routine Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch no-print">
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-[#168061] tracking-wide">
              Coin des parents · Accompagnement concret
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#132620]">
              Comment l’accompagner en douceur sur 4 semaines
            </h1>
            <p className="mt-2.5 text-sm text-[#5A6E66] leading-relaxed">
              Pas besoin d’être ingénieur informatique : à 9 ans, deux petites séances courtes par
              semaine valent mieux qu’un long cours. Le meilleur déclencheur est de chercher les
              solutions à côté de lui.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#E2ECE7] bg-white flex-1 min-h-[220px]">
            <ResilientImage
              src={IMAGES.parentCoplay}
              alt="Un parent et son fils de 9 ans résolvant ensemble une énigme de cryptographie"
              fallbackTitle="Apprendre la cybersécurité en duo parent-enfant"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#132620]">Feuille de route du premier mois</h2>
            <p className="mt-1 text-xs text-[#5A6E66]">
              Un rythme léger pour découvrir toutes les familles d’outils sans saturer les écrans.
            </p>
          </div>

          <div className="mt-5 divide-y divide-[#EDF3EF]">
            {FOUR_WEEK_PLAN.map((item) => (
              <div key={item.week} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-base font-semibold text-[#132620]">
                    <span className="text-[#168061] tabular-nums">{item.week}</span> — {item.title}
                  </p>
                  <span className="text-xs font-medium text-[#5A6E66] tabular-nums">
                    {item.duration}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#2A3E36] leading-relaxed">{item.activity}</p>
                <p className="mt-1 text-xs text-[#5A6E66]">Objectif : {item.goal}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Home Security Parental Checklist */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-5 no-print">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#168061]">
              Réglages pratiques à faire en 15 minutes
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#132620]">
              Checklist maison : sécuriser l’ordinateur et ses jeux
            </h2>
            <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
              Faites ces 6 vérifications ensemble en lui expliquant pourquoi : il comprend ainsi que
              la cybersécurité commence sur son propre bureau.
            </p>
          </div>
          <div className="text-xs font-semibold text-[#168061] tabular-nums">
            {checkedHomeIds.length} / {HOME_SECURITY_CHECKLIST.length} réglages vérifiés
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {HOME_SECURITY_CHECKLIST.map((item) => {
            const checked = checkedHomeIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleHomeCheck(item.id)}
                aria-pressed={checked}
                className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                  checked
                    ? 'bg-[#E6F4EE]/70 border-[#B6D9CA]'
                    : 'bg-[#F7FAF8] border-[#E2ECE7] hover:bg-[#EDF5F1]'
                }`}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                    checked
                      ? 'bg-[#168061] border-[#168061] text-white'
                      : 'bg-white border-[#C5D6CE] text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                <div>
                  <p className="text-xs text-[#5A6E66]">{item.area}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#132620]">{item.title}</p>
                  <p className="mt-1 text-xs text-[#5A6E66] leading-relaxed">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unplugged Screen-Free Family Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start no-print">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-[#168061] tracking-wide">
            Activités sans écran · À faire à table ou en voiture
          </p>
          <h2 className="mt-2 text-xl font-bold text-[#132620]">
            Cartes de jeux débranchés en famille
          </h2>
          <p className="mt-2.5 text-sm text-[#5A6E66] leading-relaxed">
            La cybersécurité et la logique s’apprennent très bien sans ordinateur : piochez une
            carte de 5 minutes pour transformer le goûter ou le trajet en mini-jeu de réflexion.
          </p>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6E66] tabular-nums">
            <span>
              Carte {cardIndex + 1} / {UNPLUGGED_CARDS.length} · {activeCard.duration} ·{' '}
              {activeCard.players}
            </span>
            <div className="flex items-center gap-1.5">
              {UNPLUGGED_CARDS.map((card, i) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setCardIndex(i);
                    setShowCardTip(false);
                  }}
                  aria-label={`Afficher la carte ${i + 1}`}
                  className={`w-6 h-6 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    i === cardIndex
                      ? 'bg-[#168061] text-white'
                      : 'bg-[#F3F7F5] text-[#5A6E66] hover:bg-[#E6F4EE]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-[#132620]">{activeCard.title}</h3>
            <p className="mt-2 text-sm text-[#2A3E36] leading-relaxed">{activeCard.prompt}</p>
          </div>

          {showCardTip && (
            <div className="p-3.5 rounded-xl bg-[#E6F4EE]/70 border border-[#B6D9CA] text-xs text-[#132620] leading-relaxed">
              <strong className="font-semibold text-[#0F5C45]">Astuce parent : </strong>
              {activeCard.parentTip}
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowCardTip((prev) => !prev)}
              className="text-xs font-semibold text-[#132620] hover:text-[#168061] px-3 py-2 rounded-lg border border-[#DCE8E2] hover:bg-[#F3F7F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {showCardTip ? 'Masquer l’astuce parent' : 'Voir l’astuce parent'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIndex((prev) => (prev + 1) % UNPLUGGED_CARDS.length);
                setShowCardTip(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168061] hover:text-[#0F5C45] px-3 py-2 rounded-lg hover:bg-[#E6F4EE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Carte suivante</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Why wait before HackTheBox comparison table */}
      <div className="space-y-4 no-print">
        <div className="max-w-3xl">
          <h2 className="text-xl font-bold text-[#132620]">
            Et HackTheBox dans tout ça ? Pourquoi commencer autrement à 9 ans
          </h2>
          <p className="mt-2 text-sm text-[#5A6E66] leading-relaxed">
            HackTheBox suppose déjà une aisance avec Linux, les réseaux et l’anglais technique. En
            passant d’abord par Interland, Scratch, CodeCombat et Roblox Studio, il acquiert les
            vraies fondations pour réussir sur PicoCTF, TryHackMe puis HackTheBox dès le collège.
          </p>
        </div>

        <div className="bg-white border border-[#E2ECE7] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2ECE7] bg-[#F7FAF8] text-xs font-semibold text-[#5A6E66]">
                  <th className="py-3.5 px-5 w-44">Critère</th>
                  <th className="py-3.5 px-5 text-[#0F5C45]">
                    Approche ludique à 9 ans (Interland, Scratch, CodeCombat, Roblox)
                  </th>
                  <th className="py-3.5 px-5 text-[#132620]">
                    Plateformes avancées dès 13–14 ans (HackTheBox)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EF] text-sm">
                {HTB_COMPARISON.map((row) => (
                  <tr key={row.dimension} className="align-top">
                    <td className="py-4 px-5 font-semibold text-[#132620]">{row.dimension}</td>
                    <td className="py-4 px-5 text-[#2A3E36] leading-relaxed">{row.atNine}</td>
                    <td className="py-4 px-5 text-[#5A6E66] leading-relaxed">{row.atHtb}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Ethical Explorer Charter + Printable Personalized Diploma */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6 no-print">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#168061]">
              Le socle indispensable du hacking éthique
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#132620]">
              La Charte et le Diplôme du Cyber-Explorateur
            </h2>
            <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
              Lisez ces 5 règles ensemble, cochez-les puis imprimez son diplôme personnalisé pour
              l’afficher près du bureau.
            </p>
          </div>
          <div className="text-xs font-semibold text-[#168061] tabular-nums">
            {checkedCharterIds.length} / {ETHICAL_CHARTER.length} règles acceptées
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {ETHICAL_CHARTER.map((rule, idx) => {
            const checked = checkedCharterIds.includes(rule.id);
            return (
              <button
                key={rule.id}
                type="button"
                onClick={() => onToggleCharter(rule.id)}
                aria-pressed={checked}
                className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                  checked
                    ? 'bg-[#E6F4EE]/70 border-[#B6D9CA]'
                    : 'bg-[#F7FAF8] border-[#E2ECE7] hover:bg-[#EDF5F1]'
                }`}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                    checked
                      ? 'bg-[#168061] border-[#168061] text-white'
                      : 'bg-white border-[#C5D6CE] text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#132620]">
                    <span className="tabular-nums text-[#168061] mr-1.5">0{idx + 1}.</span>
                    {rule.title}
                  </p>
                  <p className="mt-1 text-xs text-[#5A6E66] leading-relaxed">{rule.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-5 border-t border-[#EDF3EF] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="explorer-name" className="text-sm font-medium text-[#2A3E36]">
              Prénom ou pseudo pour le diplôme :
            </label>
            <input
              id="explorer-name"
              type="text"
              maxLength={24}
              value={explorerName}
              onChange={(e) => onExplorerNameChange(e.target.value)}
              placeholder="Ex. Léo ou CyberRenard"
              className="px-3.5 py-2 text-sm rounded-lg border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061] w-56"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {allCharterChecked && explorerName.trim().length > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168061]">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Charte validée</span>
              </span>
            )}
            <button
              type="button"
              onClick={handlePrintDiploma}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Imprimer le diplôme et la charte</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode Enfant seul (PIN Parent) & Multi-profils enfants */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        {/* Parent PIN Lock Card */}
        <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#168061]">
                Mode Enfant seul · Protection des réglages
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#132620]">
                Verrou PIN Parent (4 chiffres)
              </h2>
              <p className="mt-1 text-xs text-[#5A6E66] leading-relaxed">
                Activez un code à 4 chiffres pour empêcher votre enfant d’ouvrir le Guide parent ou
                de réinitialiser son carnet par erreur.
              </p>
            </div>
            <span
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                parentPinEnabled
                  ? 'bg-[#E6F4EE] text-[#168061]'
                  : 'bg-[#F3F7F5] text-[#5A6E66]'
              }`}
              aria-hidden="true"
            >
              {parentPinEnabled ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </span>
          </div>

          <form onSubmit={(e) => void handleSavePin(e)} className="flex flex-wrap items-center gap-2.5">
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={newPin}
              onChange={(e) => {
                setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinFeedback(null);
              }}
              placeholder={parentPinEnabled ? 'Nouveau PIN (4 ch.)' : 'Ex. 2580'}
              aria-label="Code PIN parent à 4 chiffres"
              className="px-3.5 py-2 text-xs font-mono tracking-widest rounded-xl border border-[#C5D6CE] bg-[#F7FAF8] text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061] w-44"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {parentPinEnabled ? 'Modifier le PIN' : 'Activer le verrou'}
            </button>
            {parentPinEnabled && (
              <>
                <button
                  type="button"
                  onClick={onLockParentSpace}
                  className="px-3.5 py-2 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Passer en mode Enfant
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetParentPinHash(null);
                    setPinFeedback('Verrou PIN désactivé.');
                  }}
                  className="px-3 py-2 text-xs font-medium text-[#5A6E66] hover:text-[#B42318] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Retirer
                </button>
              </>
            )}
          </form>

          {pinFeedback && (
            <p role="status" className="text-xs font-semibold text-[#0F5C45]">
              {pinFeedback}
            </p>
          )}
        </div>

        {/* Multi-child Profiles Manager Card */}
        <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#168061]">
                Fratrie · Jusqu’à 4 carnets indépendants
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#132620]">Profils enfants</h2>
              <p className="mt-1 text-xs text-[#5A6E66] leading-relaxed">
                Chaque enfant dispose de ses propres défis validés, badges, créations et scores de
                duel sur cet appareil.
              </p>
            </div>
            <span className="w-9 h-9 rounded-xl bg-[#E6F4EE] text-[#168061] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>

          <div className="space-y-2">
            {profiles.map((prof, idx) => {
              const isCurrent = prof.id === activeProfileId;
              const label = prof.progress.explorerName.trim() || `Explorateur ${idx + 1}`;
              return (
                <div
                  key={prof.id}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs ${
                    isCurrent
                      ? 'bg-[#E6F4EE]/70 border-[#B6D9CA]'
                      : 'bg-[#F7FAF8] border-[#E2ECE7]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSwitchProfile(prof.id)}
                    className="flex-1 text-left cursor-pointer min-w-0"
                  >
                    <span className="font-semibold text-[#132620]">{label}</span>
                    <span className="ml-2 text-[#5A6E66] tabular-nums">
                      {prof.progress.completedLabs.length}/{LAB_META.length} défis ·{' '}
                      {prof.progress.creations.length} création
                      {prof.progress.creations.length > 1 ? 's' : ''}
                    </span>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    {isCurrent ? (
                      <span className="font-semibold text-[#168061]">Actif</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSwitchProfile(prof.id)}
                        className="font-semibold text-[#0F5C45] hover:underline cursor-pointer"
                      >
                        Choisir
                      </button>
                    )}
                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(prof.id)}
                        aria-label={`Supprimer le profil ${label}`}
                        className="p-1 text-[#5A6E66] hover:text-[#B42318] rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {profiles.length < 4 && (
            <form onSubmit={handleCreateProfile} className="flex items-center gap-2">
              <input
                type="text"
                maxLength={24}
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                placeholder="Prénom ou pseudo (ex. Mia)"
                aria-label="Ajouter un profil enfant"
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ajouter</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Authenticated Parent Account, Server DB Sync & Admin Security Monitoring */}
      <ParentAccountSecurityCard
        currentProgress={currentProgress}
        onApplyServerProgress={onApplyServerProgress}
        onAuthSessionChange={onAuthSessionChange}
      />

      {/* JSON Backup / Transfer Progress Panel */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 no-print">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#168061]">
            Sauvegarde locale complète · Défis, créations, duel &amp; séances
          </p>
          <h2 className="mt-1 text-lg font-bold text-[#132620]">
            Sauvegarder ou transférer son carnet de bord (.json)
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Exportez toute sa progression (défis, objectifs, charte, créations, scores de duel et
            séances) dans un fichier JSON pour la restaurer sur un autre ordinateur ou une tablette.
          </p>
          {importFeedback && (
            <p
              className={`mt-2.5 text-xs font-semibold ${
                importFeedback.ok ? 'text-[#168061]' : 'text-[#B42318]'
              }`}
              role="status"
            >
              {importFeedback.message}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onExportProgress();
              setImportFeedback({
                ok: true,
                message: 'Carnet de bord téléchargé au format JSON.',
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Exporter (.json)</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0">
            <Upload className="w-4 h-4 text-[#168061]" aria-hidden="true" />
            <span>Importer (.json)</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleFileImport}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Project Documentation PDF Downloads (PRD & PRT) */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 no-print">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#168061]">
            Documentation officielle · Format A4 prêt à partager ou imprimer
          </p>
          <h2 className="mt-1 text-lg font-bold text-[#132620]">
            Télécharger le PRD et le PRT en PDF
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Retrouvez le <strong>PRD</strong> (Document d’Exigences Produit : vision, personas,
            9 plateformes, 23 défis, KPIs) et le <strong>PRT</strong> (Spécifications Techniques,
            sécurité, déploiement et 18 scénarios de recette validés).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="/docs/CyberAventure-Junior-PRD.pdf"
            download="CyberAventure-Junior-PRD.pdf"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Télécharger le PRD (.pdf)</span>
          </a>
          <a
            href="/docs/CyberAventure-Junior-PRT.pdf"
            download="CyberAventure-Junior-PRT.pdf"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Télécharger le PRT (.pdf)</span>
          </a>
        </div>
      </div>

      {/* Live Certificate Preview (Also serves as Print Sheet) */}
      <div className="print-only-sheet bg-white border-2 border-[#168061]/30 rounded-2xl p-8 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2ECE7] pb-6">
          <div>
            <p className="text-xs font-semibold text-[#168061] tracking-wide">
              Diplôme officiel · CyberAventure Junior
            </p>
            <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-[#132620]">
              Certificat de Cyber-Explorateur Éthique
            </h3>
            <p className="mt-1.5 text-sm text-[#5A6E66]">Décerné le {todayLabel} à :</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#168061]">{displayName}</p>
          </div>
          <div className="flex items-center gap-2 text-[#168061]">
            <Award className="w-10 h-10" aria-hidden="true" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-semibold text-[#132620] tabular-nums">
              Défis du Mini-Labo validés ({completedLabs.length} / {LAB_META.length})
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#2A3E36]">
              {LAB_META.map((lab) => (
                <li key={lab.id}>
                  {completedLabs.includes(lab.id) ? '✓' : '○'} {lab.fullTitle}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#132620] tabular-nums">
              Engagement sur les 5 règles éthiques ({checkedCharterIds.length} / 5)
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#2A3E36]">
              {ETHICAL_CHARTER.map((rule) => (
                <li key={rule.id}>
                  {checkedCharterIds.includes(rule.id) ? '✓' : '○'} {rule.title}
                </li>
              ))}
            </ul>

            <p className="mt-5 text-xs font-semibold text-[#132620] tabular-nums">
              Ceintures Cyber obtenues ({currentProgress.earnedBelts.length} / {CYBER_BELTS.length})
            </p>
            <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#2A3E36]">
              {CYBER_BELTS.map((belt) => {
                const earned = currentProgress.earnedBelts.includes(belt.id);
                return (
                  <li key={belt.id} className={earned ? 'font-semibold text-[#0F5C45]' : ''}>
                    {earned ? '★' : '○'} {belt.name}
                  </li>
                );
              })}
            </ul>

            <p className="mt-5 text-xs font-semibold text-[#132620] tabular-nums">
              Badges de spécialité ({earnedBadgesCount} / {SPECIALTY_BADGES.length})
            </p>
            <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#2A3E36]">
              {SPECIALTY_BADGES.map((badge) => {
                const earned = badge.isEarned(completedLabs, checkedCharterIds);
                return (
                  <li key={badge.id} className={earned ? 'font-semibold text-[#0F5C45]' : ''}>
                    {earned ? '★' : '○'} {badge.title}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="pt-5 border-t border-[#E2ECE7] grid grid-cols-2 gap-6 text-xs text-[#5A6E66]">
          <div>
            <p>Signature du Cyber-Explorateur :</p>
            <div className="mt-6 border-b border-[#C5D6CE] w-48" />
          </div>
          <div>
            <p>Signature du Parent co-pilote :</p>
            <div className="mt-6 border-b border-[#C5D6CE] w-48" />
          </div>
        </div>
      </div>
    </section>
  );
}
