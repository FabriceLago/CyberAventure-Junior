import { useState } from 'react';
import { Check, ExternalLink, ChevronDown, ChevronUp, Play } from 'lucide-react';
import { PLATFORMS, type PlatformCategory } from '../content/cyberData';
import { safeExternalHttpsUrl } from '../utils/fileValidation';
import { EmbeddedPlatformArena } from './platforms/EmbeddedPlatformArena';

interface PlatformsSectionProps {
  selectedPlatformId: string | null;
  onSelectPlatform: (id: string | null) => void;
  triedPlatforms: string[];
  onToggleTriedPlatform: (id: string) => void;
  onMarkTriedPlatform: (id: string) => void;
}

const CATEGORY_TABS: { id: 'all' | PlatformCategory; label: string }[] = [
  { id: 'all', label: 'Toutes (9)' },
  { id: 'reflexes', label: 'Réflexes Cyber' },
  { id: 'logique', label: 'Logique & Blocs' },
  { id: 'code', label: 'Code par le jeu' },
  { id: 'passerelle', label: 'Passerelle CTF' },
];

export function PlatformsSection({
  selectedPlatformId,
  onSelectPlatform,
  triedPlatforms,
  onToggleTriedPlatform,
  onMarkTriedPlatform,
}: PlatformsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | PlatformCategory>('all');
  const [playingPlatformId, setPlayingPlatformId] = useState<string | null>(null);

  const filteredPlatforms =
    activeCategory === 'all'
      ? PLATFORMS
      : PLATFORMS.filter((platform) => platform.category === activeCategory);

  const playingPlatform = playingPlatformId
    ? PLATFORMS.find((p) => p.id === playingPlatformId) ?? null
    : null;

  const handleOpenIntegrated = (id: string) => {
    setPlayingPlatformId(id);
    onSelectPlatform(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#168061] tracking-wide">
            9 plateformes intégrées · Jouables ici sans compte ni sortie du site
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#132620]">
            Les 9 plateformes adaptées à son âge, prêtes à jouer
          </h1>
          <p className="mt-2.5 text-sm text-[#5A6E66] leading-relaxed">
            Clique sur <strong>Jouer ici</strong> pour ouvrir une version interactive intégrée de
            chaque plateforme directement dans CyberAventure Junior (hors-ligne et sans inscription),
            ou déplie sa fiche pour les conseils parentaux.
          </p>
        </div>

        {/* Interactive segmented filter control */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl self-start lg:self-auto"
          role="tablist"
          aria-label="Filtrer par catégorie de plateforme"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                  isActive
                    ? 'bg-white text-[#132620] shadow-xs font-semibold'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Integrated Platform Arena */}
      {playingPlatform && (
        <EmbeddedPlatformArena
          platform={playingPlatform}
          triedPlatforms={triedPlatforms}
          onSwitchPlatform={(id) => {
            setPlayingPlatformId(id);
            onSelectPlatform(id);
          }}
          onClose={() => setPlayingPlatformId(null)}
          onMarkTried={onMarkTriedPlatform}
        />
      )}

      {/* Platform Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlatforms.map((platform) => {
          const isExpanded = selectedPlatformId === platform.id;
          const isTried = triedPlatforms.includes(platform.id);
          const isPlaying = playingPlatformId === platform.id;

          return (
            <article
              key={platform.id}
              id={`platform-card-${platform.id}`}
              className={`bg-white rounded-2xl border transition-colors duration-150 flex flex-col justify-between p-6 ${
                isPlaying || isExpanded
                  ? 'border-[#168061] ring-1 ring-[#168061]/20'
                  : 'border-[#E2ECE7] hover:border-[#B6D9CA]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#5A6E66] tabular-nums">
                  <span>
                    Étape {platform.stageNumber} · {platform.categoryLabel}
                  </span>
                  {isTried && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#168061] whitespace-nowrap shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Testé
                    </span>
                  )}
                </div>

                <h2 className="mt-2.5 text-lg font-bold text-[#132620]">{platform.name}</h2>

                <p className="mt-1 text-xs text-[#5A6E66] tabular-nums">
                  {platform.ageRange} · {platform.pricing} · {platform.language}
                </p>

                <p className="mt-3.5 text-sm text-[#2A3E36] leading-relaxed">
                  {platform.shortPitch}
                </p>

                {isExpanded && (
                  <div className="mt-5 pt-5 border-t border-[#EDF3EF] space-y-4 text-sm">
                    <div>
                      <p className="text-xs font-semibold text-[#168061]">L’angle cybersécurité</p>
                      <p className="mt-1 text-[#2A3E36] leading-relaxed">{platform.cyberAngle}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#132620]">
                        Première mission à tester
                      </p>
                      <p className="mt-1 text-[#2A3E36] leading-relaxed">{platform.firstMission}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#9A5B13]">Conseil parental</p>
                      <p className="mt-1 text-[#2A3E36] leading-relaxed">{platform.parentTip}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#5A6E66]">
                      <span>
                        Format : {platform.format} · {platform.publisher}
                      </span>
                      <a
                        href={safeExternalHttpsUrl(platform.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#168061] hover:text-[#0F5C45] whitespace-nowrap"
                      >
                        <span>Site officiel</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-[#EDF3EF] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectPlatform(isExpanded ? null : platform.id)}
                  aria-expanded={isExpanded}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#132620] hover:text-[#168061] py-2 px-2 -ml-2 rounded-lg hover:bg-[#F3F7F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isExpanded ? 'Réduire' : 'Détails'}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleTriedPlatform(platform.id)}
                    aria-pressed={isTried}
                    className={`text-xs font-medium px-2.5 py-2 rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isTried
                        ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45] hover:bg-[#D6EFE3]'
                        : 'bg-white border-[#DCE8E2] text-[#5A6E66] hover:bg-[#F3F7F5] hover:text-[#132620]'
                    }`}
                  >
                    {isTried ? 'Testé' : 'Marquer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenIntegrated(platform.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isPlaying ? 'En cours' : 'Jouer ici'}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

