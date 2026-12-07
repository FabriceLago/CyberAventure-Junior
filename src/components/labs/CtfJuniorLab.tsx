import { useState } from 'react';
import { Check, Code2, HelpCircle, Flag, AlertTriangle, Eye } from 'lucide-react';

interface CtfJuniorLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

const BINARY_VALUES = [32, 16, 8, 4, 2, 1];
const TARGET_NUMBER = 42; // 101010 -> 32 + 8 + 2

export function CtfJuniorLab({ isCompleted, onComplete }: CtfJuniorLabProps) {
  const [showSource, setShowSource] = useState(false);
  const [showHint1, setShowHint1] = useState(false);
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const [flagInput, setFlagInput] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'wrong' | 'success'>(
    isCompleted ? 'success' : 'idle'
  );

  const binarySum = bits.reduce((acc, bit, idx) => acc + bit * BINARY_VALUES[idx], 0);
  const step2Solved = binarySum === TARGET_NUMBER;

  const toggleBit = (index: number) => {
    setBits((prev) => prev.map((b, i) => (i === index ? (b === 1 ? 0 : 1) : b)));
  };

  const handleCheckFlag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = flagInput.trim().toUpperCase();
    if (cleaned === 'FLAG{ETOILE-42}') {
      setFeedback('success');
      if (!isCompleted) {
        onComplete();
      }
    } else {
      setFeedback('wrong');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          Défi 5 : Mini CTF Junior — La chasse au drapeau
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Bienvenue dans ton tout premier mini-défi façon <strong className="font-semibold text-slate-800">Capture The Flag</strong> !
          Trouve les 2 morceaux du secret puis assemble le drapeau final au format{' '}
          <span className="font-mono text-slate-900">FLAG&#123;MOT-NOMBRE&#125;</span>.
        </p>
      </div>

      {/* Step 1: Inspect fake webpage source */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#168061]">Indice 1 · Inspection Web</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">
              Le gardien du phare a caché un mot dans les coulisses de sa page
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint1((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-200/70 cursor-pointer whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Indice</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSource((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showSource
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
              }`}
            >
              {showSource ? (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Voir la page</span>
                </>
              ) : (
                <>
                  <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspecter le code HTML</span>
                </>
              )}
            </button>
          </div>
        </div>

        {showHint1 && (
          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Astuce de détective : clique sur « Inspecter le code HTML » et cherche une note verte
            entre <span className="font-mono">&lt;!--</span> et{' '}
            <span className="font-mono">--&gt;</span> !
          </p>
        )}

        {showSource ? (
          <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
{`<div class="phare-numerique">
  <h1>Bienvenue au Phare des Explorateurs</h1>
  <p>Tout semble parfaitement normal ici...</p>
  `}
            <span className="text-emerald-300">
              {`<!-- NOTE SECRÈTE DU GARDIEN : le 1er morceau du drapeau est ETOILE -->`}
            </span>
{`
</div>`}
          </pre>
        ) : (
          <div className="p-4 rounded-xl bg-white border border-slate-200">
            <p className="font-display font-bold text-slate-900">
              Bienvenue au Phare des Explorateurs
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Tout semble parfaitement normal ici… mais les cyber-détectives regardent toujours
              derrière l’écran !
            </p>
          </div>
        )}
      </div>

      {/* Step 2: Interactive 6-bit Binary Switch Puzzle */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#168061]">Indice 2 · Interrupteurs binaires</p>
            <p className="text-sm font-semibold text-[#132620] mt-0.5">
              Allume les bons interrupteurs (1) pour former le code binaire{' '}
              <span className="font-mono text-[#168061]">1 0 1 0 1 0</span>
            </p>
          </div>
          <span
            className={`text-xs font-mono font-semibold tabular-nums ${
              step2Solved ? 'text-[#168061]' : 'text-[#5A6E66]'
            }`}
          >
            Total = {binarySum} {step2Solved ? '· Trouvé !' : ''}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {BINARY_VALUES.map((val, idx) => {
            const isOn = bits[idx] === 1;
            return (
              <button
                key={val}
                type="button"
                onClick={() => toggleBit(idx)}
                aria-pressed={isOn}
                className={`p-3 rounded-xl border text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                  isOn
                    ? 'bg-[#168061] border-[#168061] text-white'
                    : 'bg-white border-[#C5D6CE] text-[#2A3E36] hover:bg-[#F3F7F5]'
                }`}
              >
                <span className="block font-mono text-lg font-bold tabular-nums">{bits[idx]}</span>
                <span
                  className={`block text-[11px] font-mono tabular-nums mt-0.5 ${
                    isOn ? 'text-[#D6EFE3]' : 'text-[#5A6E66]'
                  }`}
                >
                  vaut {val}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-600">
          Addition des cases allumées :{' '}
          <span className="font-mono text-slate-900 tabular-nums">
            {BINARY_VALUES.filter((_, i) => bits[i] === 1).join(' + ') || '0'} = {binarySum}
          </span>
          {step2Solved && (
            <span className="ml-2 font-semibold text-emerald-700">
              Bravo ! Le 2e morceau est 42.
            </span>
          )}
        </p>
      </div>

      {/* Step 3: Submit Flag */}
      <form onSubmit={handleCheckFlag} className="space-y-3">
        <label htmlFor="ctf-flag-input" className="block text-xs font-semibold text-slate-700">
          Étape finale : saisis le drapeau complet (ex. FLAG&#123;MOT-NOMBRE&#125;)
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="ctf-flag-input"
            type="text"
            value={flagInput}
            onChange={(e) => {
              setFlagInput(e.target.value);
              if (feedback === 'wrong') setFeedback('idle');
            }}
            placeholder="FLAG{...-..}"
            className="flex-1 font-mono text-sm uppercase px-4 py-3 rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Flag className="w-4 h-4" aria-hidden="true" />
            <span>Valider le drapeau</span>
          </button>
        </div>

        {feedback === 'success' && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2 font-semibold">
            <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>
              Drapeau capturé (FLAG&#123;ETOILE-42&#125;) ! Tu viens de réussir ton premier mini-CTF !
            </span>
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>
              Pas encore tout à fait : vérifie le mot caché dans le HTML et le total binaire
              (format <span className="font-mono font-semibold">FLAG&#123;MOT-NOMBRE&#125;</span>).
            </span>
          </div>
        )}
      </form>
    </div>
  );
}
