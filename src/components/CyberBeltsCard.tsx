import { useState } from 'react';
import { ArrowRight, Award, Check, RotateCcw, Trophy } from 'lucide-react';
import { CYBER_BELTS } from '../content/extraContent';
import type { BeltId } from '../types/progress';
import { playVictoryChime } from '../utils/kidAudio';
import { ReadAloudButton } from './ReadAloudButton';

interface CyberBeltsCardProps {
  earnedBelts: BeltId[];
  soundEnabled: boolean;
  onEarnBelt: (beltId: BeltId) => void;
}

export function CyberBeltsCard({
  earnedBelts,
  soundEnabled,
  onEarnBelt,
}: CyberBeltsCardProps) {
  const [selectedBeltId, setSelectedBeltId] = useState<BeltId>(
    () => CYBER_BELTS.find((b) => !earnedBelts.includes(b.id))?.id ?? 'blanche'
  );
  const [qIndex, setQIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const activeBelt = CYBER_BELTS.find((b) => b.id === selectedBeltId) ?? CYBER_BELTS[0];
  const question = activeBelt.questions[qIndex];
  const alreadyEarned = earnedBelts.includes(activeBelt.id);

  const handleSelectBelt = (id: BeltId) => {
    setSelectedBeltId(id);
    setQIndex(0);
    setPickedOption(null);
    setScore(0);
    setFinished(false);
  };

  const handleAnswer = (optIdx: number) => {
    if (pickedOption !== null) return;
    setPickedOption(optIdx);
    const nextScore = optIdx === question.correctIndex ? score + 1 : score;
    setScore(nextScore);
  };

  const handleNext = () => {
    if (qIndex + 1 >= activeBelt.questions.length) {
      setFinished(true);
      if (score >= 4) {
        onEarnBelt(activeBelt.id);
        playVictoryChime(soundEnabled);
      }
    } else {
      setQIndex((prev) => prev + 1);
      setPickedOption(null);
    }
  };

  const handleRetry = () => {
    setQIndex(0);
    setPickedOption(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Rituel de progression façon Dojo · 4/5 requis par ceinture
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Passage des Ceintures Cyber (Blanche → Noire)
          </h2>
          <p className="mt-1 text-sm text-[#5A6E66]">
            Choisis ta prochaine ceinture et réponds aux 5 questions sans chronomètre pour la
            décrocher et l’afficher sur ton diplôme imprimable !
          </p>
        </div>

        <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums shrink-0">
          {earnedBelts.length} / {CYBER_BELTS.length} ceintures
        </span>
      </div>

      {/* 5 Belt Selector Strip */}
      <div
        className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
        role="tablist"
        aria-label="Choisir une Ceinture Cyber"
      >
        {CYBER_BELTS.map((belt) => {
          const isSelected = belt.id === activeBelt.id;
          const isDone = earnedBelts.includes(belt.id);
          return (
            <button
              key={belt.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectBelt(belt.id)}
              className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#168061] bg-[#F5FAF7] ring-1 ring-[#168061]/25'
                  : 'border-[#E2ECE7] bg-white hover:border-[#B6D9CA]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="h-3 w-10 rounded-sm border shrink-0"
                  style={{
                    backgroundColor: belt.colorHex,
                    borderColor: belt.borderHex,
                  }}
                  aria-hidden="true"
                />
                {isDone && <Check className="w-3.5 h-3.5 text-[#168061] shrink-0" aria-hidden="true" />}
              </div>
              <p className="mt-2 text-xs font-bold text-[#132620]">{belt.name}</p>
              <p className="text-[11px] text-[#5A6E66]">{isDone ? 'Obtenue' : 'À passer'}</p>
            </button>
          );
        })}
      </div>

      {/* Active Exam Box */}
      {finished ? (
        <div
          className={`rounded-2xl border p-6 space-y-4 ${
            score >= 4
              ? 'bg-[#E6F4EE]/70 border-[#B6D9CA]'
              : 'bg-[#F7FAF8] border-[#DCE8E2]'
          }`}
        >
          <div className="flex items-center gap-2.5 text-[#0F5C45]">
            {score >= 4 ? (
              <Trophy className="w-6 h-6 shrink-0" aria-hidden="true" />
            ) : (
              <Award className="w-6 h-6 text-[#5A6E66] shrink-0" aria-hidden="true" />
            )}
            <h3 className="text-lg font-bold text-[#132620]">
              {score >= 4
                ? `Bravo ! ${activeBelt.name} décrochée (${score} / 5) !`
                : `Score : ${score} / 5 — Encore un petit entraînement pour la ${activeBelt.name} !`}
            </h3>
          </div>
          <p className="text-sm text-[#2A3E36] leading-relaxed">
            {score >= 4
              ? 'Ta nouvelle ceinture est ajoutée à ton carnet de bord et apparaîtra automatiquement sur ton Diplôme imprimable.'
              : 'Il faut au moins 4 bonnes réponses sur 5 pour valider la ceinture. Tu peux réessayer tout de suite !'}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F5C45] bg-white hover:bg-[#F3F7F5] border border-[#B6D9CA] rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Refaire cet examen</span>
            </button>
            {score >= 4 &&
              CYBER_BELTS.findIndex((b) => b.id === activeBelt.id) < CYBER_BELTS.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = CYBER_BELTS.findIndex((b) => b.id === activeBelt.id) + 1;
                    handleSelectBelt(CYBER_BELTS[nextIdx].id);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer"
                >
                  <span>Tenter la ceinture suivante</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-bold text-[#132620]">{activeBelt.name}</span>
              <span className="text-[#5A6E66]"> · {activeBelt.subtitle}</span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="font-mono font-semibold text-[#168061] tabular-nums">
                Question {qIndex + 1} / {activeBelt.questions.length}
              </span>
              <ReadAloudButton compact text={`${activeBelt.name}. ${question.question}`} />
            </div>
          </div>

          <p className="text-base font-bold text-[#132620] leading-snug">{question.question}</p>

          <div className="space-y-2.5">
            {question.options.map((opt, idx) => {
              const isPicked = pickedOption === idx;
              const isRight = idx === question.correctIndex;
              const show = pickedOption !== null;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={show}
                  onClick={() => handleAnswer(idx)}
                  className={`w-full p-3.5 rounded-xl border text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${
                    show && isRight
                      ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45] font-semibold'
                      : show && isPicked && !isRight
                      ? 'bg-[#FEF3F2] border-[#F04438] text-[#912018]'
                      : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#EDF5F1]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {pickedOption !== null && (
            <div className="pt-3 border-t border-[#E2ECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#2A3E36] leading-relaxed" role="status">
                <strong>
                  {pickedOption === question.correctIndex ? 'Bonne réponse ! ' : 'À retenir : '}
                </strong>
                {question.explanation}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <span>
                  {qIndex + 1 >= activeBelt.questions.length
                    ? 'Voir mon résultat'
                    : 'Question suivante'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {alreadyEarned && (
            <p className="text-[11px] font-medium text-[#168061]">
              Tu as déjà obtenu la {activeBelt.name} — tu peux la repasser pour t’entraîner !
            </p>
          )}
        </div>
      )}
    </div>
  );
}
