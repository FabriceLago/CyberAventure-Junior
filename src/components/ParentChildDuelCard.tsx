import { useState } from 'react';
import { ArrowRight, RotateCcw, Swords, Trophy } from 'lucide-react';
import { DUEL_QUESTIONS } from '../content/extraContent';
import type { DuelStats } from '../types/progress';
import { playVictoryChime } from '../utils/kidAudio';
import { ReadAloudButton } from './ReadAloudButton';

interface ParentChildDuelCardProps {
  explorerName?: string;
  duelStats: DuelStats;
  soundEnabled: boolean;
  onRecordDuelResult: (childScore: number, parentScore: number) => void;
}

const TOTAL_ROUNDS = 6; // 3 questions for Child, 3 questions for Parent

export function ParentChildDuelCard({
  explorerName,
  duelStats,
  soundEnabled,
  onRecordDuelResult,
}: ParentChildDuelCardProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [questionOffset, setQuestionOffset] = useState(0);
  const [childScore, setChildScore] = useState(0);
  const [parentScore, setParentScore] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const childLabel = explorerName?.trim() || 'Cyber-Explorateur';
  const isChildTurn = roundIdx % 2 === 0;
  const currentQuestion = DUEL_QUESTIONS[(roundIdx + questionOffset) % DUEL_QUESTIONS.length];

  const handleAnswer = (optionIdx: number) => {
    if (pickedOption !== null) return;
    setPickedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      if (isChildTurn) {
        setChildScore((s) => s + 1);
      } else {
        setParentScore((s) => s + 1);
      }
    }
  };

  const handleNextRound = () => {
    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      setFinished(true);
      onRecordDuelResult(childScore, parentScore);
      playVictoryChime(soundEnabled);
    } else {
      setRoundIdx((r) => r + 1);
      setPickedOption(null);
    }
  };

  const handleReset = () => {
    setRoundIdx(0);
    setQuestionOffset((prev) => (prev + 2) % DUEL_QUESTIONS.length);
    setChildScore(0);
    setParentScore(0);
    setPickedOption(null);
    setFinished(false);
  };

  return (
    <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Jeu à deux sur le même écran · 6 manches alternées
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620] flex items-center gap-2">
            <Swords className="w-5 h-5 text-[#168061]" aria-hidden="true" />
            <span>Duel amical : {childLabel} vs Parent</span>
          </h2>
          <p className="mt-1 text-sm text-[#5A6E66]">
            Chacun répond à tour de rôle à 3 questions cyber. L’historique des victoires est
            sauvegardé dans le carnet !
          </p>
        </div>

        {/* Live Scoreboard */}
        <div className="flex items-center gap-3 bg-[#F3F7F5] border border-[#DCE8E2] rounded-xl px-4 py-2.5 text-xs tabular-nums shrink-0">
          <div className="text-center">
            <p className="text-[#5A6E66] truncate max-w-[100px]">{childLabel}</p>
            <p className="font-display text-lg font-bold text-[#168061]">{childScore}</p>
          </div>
          <span className="text-[#B8CBC2] font-bold">—</span>
          <div className="text-center">
            <p className="text-[#5A6E66]">Parent</p>
            <p className="font-display text-lg font-bold text-[#132620]">{parentScore}</p>
          </div>
        </div>
      </div>

      {/* Persistent All-Time Duel Summary */}
      {duelStats.gamesPlayed > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
          <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#E2ECE7]">
            <p className="text-[#5A6E66]">Duels joués</p>
            <p className="mt-1 font-display text-lg font-bold text-[#132620]">
              {duelStats.gamesPlayed}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#E6F4EE]/60 border border-[#B6D9CA]">
            <p className="text-[#0F5C45] truncate">Victoires {childLabel}</p>
            <p className="mt-1 font-display text-lg font-bold text-[#168061]">
              {duelStats.childWins}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#E2ECE7]">
            <p className="text-[#5A6E66]">Victoires Parent</p>
            <p className="mt-1 font-display text-lg font-bold text-[#132620]">
              {duelStats.parentWins}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#E2ECE7]">
            <p className="text-[#5A6E66]">Record {childLabel}</p>
            <p className="mt-1 font-display text-lg font-bold text-[#168061]">
              {duelStats.bestChildScore} / 3
            </p>
          </div>
        </div>
      )}

      {finished ? (
        <div className="rounded-2xl border border-[#B6D9CA] bg-[#E6F4EE]/70 p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#0F5C45]">
            <Trophy className="w-6 h-6 shrink-0" aria-hidden="true" />
            <h3 className="text-lg font-bold">
              {childScore > parentScore
                ? `Victoire de ${childLabel} (${childScore} à ${parentScore}) !`
                : parentScore > childScore
                ? `Victoire du Parent (${parentScore} à ${childScore}) — prêt pour la revanche ?`
                : `Égalité parfaite (${childScore} à ${parentScore}) : duo imbattable !`}
            </h3>
          </div>
          <p className="text-sm text-[#132620] leading-relaxed">
            Score enregistré dans le carnet ! Vous avez révisé ensemble 6 réflexes indispensables de
            la cybersécurité en vous amusant.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rejouer une revanche</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={`font-semibold ${
                isChildTurn ? 'text-[#168061]' : 'text-[#132620]'
              }`}
            >
              Manche {roundIdx + 1} / {TOTAL_ROUNDS} · Au tour de :{' '}
              <strong>{isChildTurn ? childLabel : 'Parent'}</strong>
            </span>
            <div className="flex items-center gap-2.5">
              <span className="text-[#5A6E66]">{currentQuestion.category}</span>
              <ReadAloudButton
                compact
                text={`${isChildTurn ? childLabel : 'Parent'}, voici ta question : ${currentQuestion.question}`}
              />
            </div>
          </div>

          <p className="text-base font-bold text-[#132620] leading-snug">
            {currentQuestion.question}
          </p>

          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = pickedOption === idx;
              const isRight = idx === currentQuestion.correctIndex;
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
                  {pickedOption === currentQuestion.correctIndex
                    ? '+1 point ! '
                    : 'Bien tenté ! '}
                </strong>
                {currentQuestion.tip}
              </p>
              <button
                type="button"
                onClick={handleNextRound}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <span>{roundIdx + 1 >= TOTAL_ROUNDS ? 'Voir le résultat' : 'Manche suivante'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
