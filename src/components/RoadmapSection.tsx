import { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { IMAGES, LEARNING_STAGES, PLATFORMS } from '../content/cyberData';
import { ResilientImage } from './ResilientImage';

interface RoadmapSectionProps {
  completedMilestones: string[];
  onToggleMilestone: (id: string) => void;
  onSelectPlatform: (platformId: string) => void;
}

export function RoadmapSection({
  completedMilestones,
  onToggleMilestone,
  onSelectPlatform,
}: RoadmapSectionProps) {
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const activeStage = LEARNING_STAGES[activeStageIndex];
  const stagePlatforms = PLATFORMS.filter((p) => activeStage.platformIds.includes(p.id));

  return (
    <section className="space-y-6">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#168061] tracking-wide">
          Progression recommandée · De 9 ans jusqu’au collège
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#132620]">
          Un parcours en 4 îles pour passer du jeu au hacking éthique
        </h1>
        <p className="mt-2.5 text-sm text-[#5A6E66] leading-relaxed">
          À 9 ans, le secret est de nourrir sa curiosité sans le décourager avec des outils
          d’adultes comme HackTheBox. Chaque étape pose une brique solide — réflexes, logique, vrai
          code, puis défis guidés.
        </p>
      </div>

      {/* Visual Archipelago Map */}
      <div className="rounded-2xl overflow-hidden border border-[#E2ECE7] bg-white">
        <div className="relative aspect-[16/8] sm:aspect-[16/7] w-full bg-[#F3F7F5]">
          <ResilientImage
            src={IMAGES.islands}
            alt="Carte illustrée des quatre îles d’apprentissage de la cybersécurité"
            fallbackTitle="Archipel des 4 étapes CyberAventure"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D211B]/80 via-[#0D211B]/30 to-transparent p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4">
            <div className="text-white">
              <p className="text-xs font-medium text-[#D6EFE3]">
                Île {activeStage.number} sélectionnée · {activeStage.ageRange}
              </p>
              <p className="text-lg sm:text-xl font-semibold mt-0.5">{activeStage.title}</p>
            </div>
            <div className="text-xs text-[#D6EFE3] tabular-nums">
              {activeStage.milestones.filter((m) => completedMilestones.includes(m.id)).length} /{' '}
              {activeStage.milestones.length} objectifs validés sur cette étape
            </div>
          </div>
        </div>

        {/* Interactive 4-stage selector bar */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2ECE7] bg-white"
          role="tablist"
          aria-label="Étapes du parcours"
        >
          {LEARNING_STAGES.map((stage, idx) => {
            const isSelected = idx === activeStageIndex;
            const stageDoneCount = stage.milestones.filter((m) =>
              completedMilestones.includes(m.id)
            ).length;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveStageIndex(idx)}
                className={`text-left p-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#168061] cursor-pointer ${
                  isSelected
                    ? 'bg-[#E6F4EE]/80 text-[#132620]'
                    : 'bg-white text-[#5A6E66] hover:bg-[#F5FAF7] hover:text-[#132620]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                  <span className={isSelected ? 'font-semibold text-[#168061]' : 'text-[#5A6E66]'}>
                    Étape {stage.number} · {stage.ageRange}
                  </span>
                  <span className="text-[#5A6E66]">
                    {stageDoneCount}/{stage.milestones.length}
                  </span>
                </div>
                <p className="mt-2 font-display text-base font-semibold text-[#132620]">
                  {stage.title}
                </p>
                <p className="mt-1 text-xs text-[#5A6E66]">{stage.duration}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6E66] tabular-nums">
              <span className="font-semibold text-[#168061]">Étape {activeStage.number}</span>
              <span aria-hidden="true">·</span>
              <span>{activeStage.ageRange}</span>
              <span aria-hidden="true">·</span>
              <span>{activeStage.duration}</span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-[#132620]">{activeStage.title}</h2>
            <p className="mt-1 text-sm font-medium text-[#5A6E66]">{activeStage.subtitle}</p>
            <p className="mt-3 text-sm text-[#2A3E36] leading-relaxed">{activeStage.summary}</p>
          </div>

          <div className="pt-5 border-t border-[#EDF3EF]">
            <h3 className="text-sm font-semibold text-[#132620]">
              Ce qu’il développe à cette étape
            </h3>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#2A3E36]">
              {activeStage.keySkills.map((skill) => (
                <li key={skill} className="flex items-start gap-2.5 leading-snug">
                  <span
                    className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#168061] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-5 border-t border-[#EDF3EF]">
            <h3 className="text-sm font-semibold text-[#132620]">
              Plateformes phares de cette étape
            </h3>
            <div className="mt-3 divide-y divide-[#EDF3EF] border-y border-[#EDF3EF]">
              {stagePlatforms.map((platform) => (
                <div key={platform.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#132620] text-sm">{platform.name}</p>
                    <p className="text-xs text-[#5A6E66] mt-0.5">
                      {platform.ageRange} · {platform.pricing} · {platform.language}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectPlatform(platform.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168061] hover:text-[#0F5C45] whitespace-nowrap shrink-0 px-3 py-2 rounded-lg hover:bg-[#E6F4EE] transition-colors cursor-pointer"
                  >
                    <span>Voir la fiche</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Weekend Mission & Checkable Milestones */}
        <div className="lg:col-span-5 bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#168061]">Idée d’activité ce week-end</p>
            <p className="mt-2 text-sm text-[#2A3E36] leading-relaxed">
              {activeStage.weekendMission}
            </p>
          </div>

          <div className="pt-5 border-t border-[#EDF3EF]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#132620]">Carnet de progression</h3>
              <span className="text-xs text-[#5A6E66] tabular-nums">
                {activeStage.milestones.filter((m) => completedMilestones.includes(m.id)).length} /{' '}
                {activeStage.milestones.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5A6E66]">
              Cochez ensemble chaque objectif accompli (sauvegardé sur cet appareil).
            </p>

            <div className="mt-4 space-y-2.5">
              {activeStage.milestones.map((milestone) => {
                const isDone = completedMilestones.includes(milestone.id);
                return (
                  <button
                    key={milestone.id}
                    type="button"
                    onClick={() => onToggleMilestone(milestone.id)}
                    aria-pressed={isDone}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl text-left border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                      isDone
                        ? 'bg-[#E6F4EE]/70 border-[#B6D9CA] text-[#132620]'
                        : 'bg-[#F7FAF8] border-[#E2ECE7] text-[#2A3E36] hover:bg-[#EDF5F1]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                        isDone
                          ? 'bg-[#168061] border-[#168061] text-white'
                          : 'bg-white border-[#C5D6CE] text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm leading-snug">
                      <span className={isDone ? 'line-through text-[#5A6E66]' : 'font-medium'}>
                        {milestone.label}
                      </span>
                      {isDone && (
                        <span className="block text-xs font-medium text-[#168061] mt-0.5">
                          Validé
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
