import { ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';
import { PLATFORMS, type PlatformItem } from '../../content/cyberData';
import { safeExternalHttpsUrl } from '../../utils/fileValidation';
import { CyberSprintersPlay, InterlandPlay } from './ReflexesPlatforms';
import {
  CodeCombatPlay,
  CodeOrgPlay,
  RobloxStudioPlay,
  ScratchPlay,
} from './LogicCodePlatforms';
import { PasseTonHackPlay, PicoCtfPlay, TryHackMePlay } from './CtfGatewayPlatforms';

interface EmbeddedPlatformArenaProps {
  platform: PlatformItem;
  triedPlatforms: string[];
  onSwitchPlatform: (id: string) => void;
  onClose: () => void;
  onMarkTried: (id: string) => void;
}

export function EmbeddedPlatformArena({
  platform,
  triedPlatforms,
  onSwitchPlatform,
  onClose,
  onMarkTried,
}: EmbeddedPlatformArenaProps) {
  const isCompleted = triedPlatforms.includes(platform.id);
  const handleComplete = () => onMarkTried(platform.id);

  return (
    <div className="bg-white rounded-2xl border border-[#168061]/35 p-5 sm:p-6 space-y-5">
      {/* Top Arena Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EDF3EF] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6E66]">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 font-semibold text-[#168061] hover:text-[#0F5C45] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Toutes les fiches</span>
            </button>
            <span aria-hidden="true">·</span>
            <span>
              Étape {platform.stageNumber} · {platform.categoryLabel} · {platform.ageRange}
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#132620]">{platform.name}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5C45] px-3 py-1.5 rounded-lg bg-[#E6F4EE]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              Validé dans le carnet
            </span>
          ) : (
            <span className="text-xs text-[#5A6E66]">
              Réussis la mission ci-dessous pour valider
            </span>
          )}
          <a
            href={safeExternalHttpsUrl(platform.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#5A6E66] hover:text-[#132620] px-3 py-1.5 rounded-lg border border-[#DCE8E2] hover:bg-[#F3F7F5] transition-colors whitespace-nowrap"
          >
            <span>Site officiel</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Quick Switcher Across All 9 Integrated Platforms */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Changer de plateforme intégrée"
      >
        {PLATFORMS.map((p) => {
          const active = p.id === platform.id;
          const done = triedPlatforms.includes(p.id);
          const shortName = p.name.split('(')[0].trim();
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSwitchPlatform(p.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#168061] border-[#168061] text-white font-semibold'
                  : done
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45] hover:bg-[#D6EFE3]'
                  : 'bg-[#F8FBFA] border-[#E2ECE7] text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              {done ? '✓ ' : ''}
              {shortName}
            </button>
          );
        })}
      </div>

      {/* Embedded Interactive Sandbox */}
      <div>
        {platform.id === 'interland' && (
          <InterlandPlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
        {platform.id === 'cybersprinters' && (
          <CyberSprintersPlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
        {platform.id === 'scratch' && (
          <ScratchPlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
        {platform.id === 'codeorg' && (
          <CodeOrgPlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
        {platform.id === 'codecombat' && (
          <CodeCombatPlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
        {platform.id === 'roblox-studio' && (
          <RobloxStudioPlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
        {platform.id === 'passe-ton-hack' && (
          <PasseTonHackPlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
        {platform.id === 'picoctf' && (
          <PicoCtfPlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
        {platform.id === 'tryhackme' && (
          <TryHackMePlay onComplete={handleComplete} isCompleted={isCompleted} />
        )}
      </div>

      {/* Compact Parent Tip Strip */}
      <div className="pt-4 border-t border-[#EDF3EF] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5A6E66]">
        <p>
          <strong className="text-[#132620]">Astuce parent :</strong> {platform.parentTip}
        </p>
        <span className="whitespace-nowrap shrink-0 text-[#168061] font-medium">
          100 % intégré · Sans compte · Hors-ligne
        </span>
      </div>
    </div>
  );
}
