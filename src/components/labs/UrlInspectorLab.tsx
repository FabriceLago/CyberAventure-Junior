import { useState } from 'react';
import { Check, AlertTriangle, ShieldCheck, ArrowRight, RotateCcw } from 'lucide-react';

interface UrlInspectorLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface UrlCase {
  id: string;
  context: string;
  protocol: string;
  subdomain: string;
  realDomain: string;
  path: string;
  isFake: boolean;
  explanation: string;
}

const URL_CASES: UrlCase[] = [
  {
    id: 'url-1',
    context: 'Lien reçu dans un chat pour obtenir un chapeau gratuit sur Roblox :',
    protocol: 'https://',
    subdomain: '',
    realDomain: 'r0blox.com',
    path: '/cadeau-gratuit',
    isFake: true,
    explanation:
      'Sosie piégé ! Regarde bien le zéro « 0 » à la place de la lettre « o » dans r0blox.com (typosquatting).',
  },
  {
    id: 'url-2',
    context: 'Lien dans les favoris pour lancer Interland – Google :',
    protocol: 'https://',
    subdomain: 'beinternetawesome.',
    realDomain: 'withgoogle.com',
    path: '/fr_fr/interland',
    isFake: false,
    explanation:
      'Site officiel sûr ! Le vrai nom de domaine juste avant le premier « / » est bien withgoogle.com.',
  },
  {
    id: 'url-3',
    context: 'Lien trouvé sous une vidéo promettant des blocs secrets sur Scratch :',
    protocol: 'https://',
    subdomain: 'scratch.mit.edu.',
    realDomain: 'cadeau-rapide.xyz',
    path: '/connexion',
    isFake: true,
    explanation:
      'Piège classique ! Les mots « scratch.mit.edu » sont au début pour tromper, mais le VRAI domaine juste avant le « / » est cadeau-rapide.xyz.',
  },
  {
    id: 'url-4',
    context: 'Site officiel pour continuer sa quête Python :',
    protocol: 'https://',
    subdomain: '',
    realDomain: 'codecombat.com',
    path: '/play',
    isFake: false,
    explanation:
      'Site officiel sûr ! Connexion HTTPS et domaine officiel exact codecombat.com.',
  },
  {
    id: 'url-5',
    context: 'E-mail urgent disant de vérifier son compte immédiatement :',
    protocol: 'http://',
    subdomain: 'support.',
    realDomain: 'google-securite-alerte.net',
    path: '/verif',
    isFake: true,
    explanation:
      'Faux site ! Ce n’est pas google.com mais « google-securite-alerte.net », et en plus il est en HTTP sans cadenas.',
  },
];

export function UrlInspectorLab({ isCompleted, onComplete }: UrlInspectorLabProps) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const current = URL_CASES[idx];
  const userChoice = answers[current.id];
  const hasAnswered = userChoice !== undefined;
  const isCorrect = hasAnswered && userChoice === current.isFake;
  const correctCount = URL_CASES.filter((c) => answers[c.id] === c.isFake).length;

  const handleSelect = (choseFake: boolean) => {
    const next = { ...answers, [current.id]: choseFake };
    setAnswers(next);
    const nextScore = URL_CASES.filter((c) => next[c.id] === c.isFake).length;
    if (nextScore === URL_CASES.length && !isCompleted) {
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#132620]">
            Défi 13 : Repère le vrai nom de domaine (Inspecteur d’URL)
          </h3>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Règle d’or du cyber-détective : le vrai propriétaire d’un site se trouve{' '}
            <strong className="font-semibold text-[#132620]">juste avant le premier « / »</strong>.
            Démasque les faux sites sosies !
          </p>
        </div>

        <span className="text-xs font-semibold text-[#5A6E66] tabular-nums">
          Adresse {idx + 1} / {URL_CASES.length} · Score : {correctCount}/{URL_CASES.length}
        </span>
      </div>

      {/* Case Selector Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {URL_CASES.map((item, i) => {
          const ans = answers[item.id];
          const ok = ans !== undefined && ans === item.isFake;
          const wrong = ans !== undefined && ans !== item.isFake;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                i === idx
                  ? 'bg-[#168061] border-[#168061] text-white'
                  : ok
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : wrong
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-white border-[#E2ECE7] text-[#5A6E66] hover:bg-[#F3F7F5]'
              }`}
            >
              URL {i + 1}
              {ok ? ' · ✓' : wrong ? ' · ?' : ''}
            </button>
          );
        })}

        {Object.keys(answers).length > 0 && (
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setIdx(0);
            }}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#5A6E66] hover:text-[#132620] px-2.5 py-1.5 rounded-lg hover:bg-[#F3F7F5] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rejouer</span>
          </button>
        )}
      </div>

      {/* Simulated Browser Address Bar */}
      <div className="p-5 rounded-xl border border-[#E2ECE7] bg-[#F7FAF8] space-y-3">
        <p className="text-xs text-[#5A6E66]">{current.context}</p>
        <div className="p-3.5 rounded-xl bg-white border border-[#C5D6CE] font-mono text-sm sm:text-base break-all">
          <span className="text-[#5A6E66]">{current.protocol}</span>
          <span className="text-[#5A6E66]">{current.subdomain}</span>
          <span
            className={
              hasAnswered
                ? current.isFake
                  ? 'bg-amber-100 text-amber-950 font-bold px-1 rounded'
                  : 'bg-[#E6F4EE] text-[#0F5C45] font-bold px-1 rounded'
                : 'text-[#132620] font-semibold'
            }
          >
            {current.realDomain}
          </span>
          <span className="text-[#89A096]">{current.path}</span>
        </div>

        {hasAnswered && (
          <p className="text-xs text-[#5A6E66]">
            Vrai domaine principal surligné :{' '}
            <strong className="font-mono text-[#132620]">{current.realDomain}</strong>
          </p>
        )}
      </div>

      {/* Decision Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => handleSelect(false)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            userChoice === false
              ? 'bg-[#168061] border-[#168061] text-white'
              : 'bg-white border-[#C5D6CE] text-[#132620] hover:bg-[#F3F7F5]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Site officiel sûr</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect(true)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            userChoice === true
              ? 'bg-amber-700 border-amber-700 text-white'
              : 'bg-white border-[#C5D6CE] text-[#132620] hover:bg-[#F3F7F5]'
          }`}
        >
          <AlertTriangle className="w-4 h-4" aria-hidden="true" />
          <span>Faux site (Sosie piégé)</span>
        </button>

        {hasAnswered && idx < URL_CASES.length - 1 && (
          <button
            type="button"
            onClick={() => setIdx((prev) => prev + 1)}
            className="ml-auto inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#168061] hover:bg-[#E6F4EE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>URL suivante</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {hasAnswered && (
        <div
          className={`p-4 rounded-xl border text-sm space-y-1.5 ${
            isCorrect
              ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <p className="font-semibold flex items-center gap-2">
            {isCorrect ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Bien repéré !</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                <span>Attention au piège dans l’adresse !</span>
              </>
            )}
          </p>
          <p className="text-xs leading-relaxed text-[#2A3E36]">{current.explanation}</p>
        </div>
      )}
    </div>
  );
}
