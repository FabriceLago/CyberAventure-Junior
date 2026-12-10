import { useState } from 'react';
import { Check, AlertTriangle, ShieldCheck, ArrowRight, RotateCcw } from 'lucide-react';
import { PHISHING_CASES } from '../../content/cyberData';

interface PhishingLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

export function PhishingLab({ isCompleted, onComplete }: PhishingLabProps) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const currentCase = PHISHING_CASES[caseIndex];
  const userChoice = answers[currentCase.id];
  const hasAnswered = userChoice !== undefined;
  const isCorrect = hasAnswered && userChoice === currentCase.isPhishing;

  const correctCount = PHISHING_CASES.filter((c) => answers[c.id] === c.isPhishing).length;
  const answeredCount = Object.keys(answers).length;

  const handleChoose = (chosePhishing: boolean) => {
    const nextAnswers = { ...answers, [currentCase.id]: chosePhishing };
    setAnswers(nextAnswers);

    const nextCorrect = PHISHING_CASES.filter((c) => nextAnswers[c.id] === c.isPhishing).length;
    if (nextCorrect === PHISHING_CASES.length && !isCompleted) {
      onComplete();
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCaseIndex(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Défi 2 : Détective Anti-Phishing
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Examine bien l’expéditeur, le ton du message et le lien. S’agit-il d’un message normal
            ou d’un piège ?
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600 tabular-nums">
          Enquête {caseIndex + 1} / {PHISHING_CASES.length} · Score : {correctCount}/
          {PHISHING_CASES.length}
        </div>
      </div>

      {/* Case Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {PHISHING_CASES.map((item, idx) => {
          const ans = answers[item.id];
          const ok = ans !== undefined && ans === item.isPhishing;
          const wrong = ans !== undefined && ans !== item.isPhishing;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCaseIndex(idx)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                idx === caseIndex
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : wrong
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Message {idx + 1}
              {ok ? ' · Juste' : wrong ? ' · À revoir' : ''}
            </button>
          );
        })}
        {answeredCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rejouer</span>
          </button>
        )}
      </div>

      {/* Simulated Inbox Message Card */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden">
        <div className="px-5 py-3.5 bg-white border-b border-slate-200 space-y-1 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
            <span>Canal : {currentCase.channel}</span>
            <span>De : <strong className="font-mono text-slate-800">{currentCase.sender}</strong></span>
          </div>
          <p className="text-sm font-semibold text-slate-900 pt-1">{currentCase.subject}</p>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-800 leading-relaxed">{currentCase.body}</p>
          {currentCase.linkPreview && (
            <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs">
              <span className="text-slate-500">Lien affiché : </span>
              <span className="font-mono text-[#168061] break-all">{currentCase.linkPreview}</span>
            </div>
          )}
        </div>
      </div>

      {/* Decision Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => handleChoose(false)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            userChoice === false
              ? 'bg-emerald-700 border-emerald-700 text-white'
              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Message sûr</span>
        </button>

        <button
          type="button"
          onClick={() => handleChoose(true)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            userChoice === true
              ? 'bg-amber-700 border-amber-700 text-white'
              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
          }`}
        >
          <AlertTriangle className="w-4 h-4" aria-hidden="true" />
          <span>C’est un piège (Phishing)</span>
        </button>

        {hasAnswered && caseIndex < PHISHING_CASES.length - 1 && (
          <button
            type="button"
            onClick={() => setCaseIndex((prev) => prev + 1)}
            className="ml-auto inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#168061] hover:text-[#0F5C45] hover:bg-[#E6F4EE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Message suivant</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Clue Feedback Panel */}
      {hasAnswered && (
        <div
          className={`p-4 rounded-xl border space-y-3 ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-amber-50 border-amber-200'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            {isCorrect ? (
              <>
                <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span className="text-emerald-900">Bien vu, détective !</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
                <span className="text-amber-900">Presque ! Regardons les indices ensemble.</span>
              </>
            )}
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">{currentCase.explanation}</p>
          <ul className="space-y-1.5 text-xs text-slate-700 pt-1">
            {currentCase.clues.map((clue) => (
              <li key={clue} className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" aria-hidden="true" />
                <span>{clue}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
