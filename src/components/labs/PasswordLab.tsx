import { useEffect, useState } from 'react';
import { Check, AlertTriangle, ShieldCheck, Shuffle, Eye, EyeOff, RotateCcw } from 'lucide-react';

interface PasswordLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

const FUN_WORDS = [
  ['3', '7', '9', '42'],
  ['Tortues', 'Dragons', 'Loutres', 'Robots'],
  ['Bleues', 'Rapides', 'Malines', 'Cosmiques'],
  ['Codent', 'Volent', 'Dansent', 'Veillent'],
  ['!', '?', '#', '@'],
];

const COMMON_WEAK = ['123456', 'azerty', 'password', 'motdepasse', 'roblox', 'minecraft', 'lucas'];

export function PasswordLab({ isCompleted, onComplete }: PasswordLabProps) {
  const [password, setPassword] = useState('lucas2017');
  const [showPassword, setShowPassword] = useState(true);

  const lengthOk = password.length >= 12;
  const hasUpperAndLower = /[A-Z]/.test(password) && /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9\s]/.test(password);
  const isCommon = COMMON_WEAK.some((w) => password.toLowerCase().includes(w));

  const score =
    (lengthOk ? 1 : 0) +
    (hasUpperAndLower ? 1 : 0) +
    (hasDigit ? 1 : 0) +
    (hasSymbol ? 1 : 0) -
    (isCommon && password.length < 14 ? 1 : 0);

  const level =
    score >= 4 && !isCommon
      ? {
          label: 'Très fort — Coffre imprenable',
          time: 'Plusieurs centaines d’années',
          barWidth: 'w-full',
          barColor: 'bg-emerald-600',
          textColor: 'text-emerald-800',
          bg: 'bg-emerald-50 border-emerald-200',
          strong: true,
        }
      : score >= 2
      ? {
          label: 'Moyen — Peut encore être amélioré',
          time: 'Quelques heures à quelques jours',
          barWidth: 'w-2/3',
          barColor: 'bg-amber-500',
          textColor: 'text-amber-800',
          bg: 'bg-amber-50 border-amber-200',
          strong: false,
        }
      : {
          label: 'Fragile — Un robot le devine vite',
          time: 'Moins d’une seconde',
          barWidth: 'w-1/4',
          barColor: 'bg-red-600',
          textColor: 'text-red-800',
          bg: 'bg-red-50 border-red-200',
          strong: false,
        };

  useEffect(() => {
    if (level.strong && !isCompleted) {
      onComplete();
    }
  }, [level.strong, isCompleted, onComplete]);

  const handleGeneratePassphrase = () => {
    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    const generated = `${pick(FUN_WORDS[0])}-${pick(FUN_WORDS[1])}-${pick(FUN_WORDS[2])}-${pick(FUN_WORDS[3])}${pick(FUN_WORDS[4])}`;
    setPassword(generated);
  };

  const criteria = [
    { label: 'Au moins 12 caractères (le secret n°1)', ok: lengthOk },
    { label: 'Majuscules et minuscules mélangées', ok: hasUpperAndLower },
    { label: 'Au moins un chiffre', ok: hasDigit },
    { label: 'Au moins un symbole (! ? # -)', ok: hasSymbol },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          Défi 1 : Forger un mot de passe imprenable
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Teste un mot de passe simple comme <span className="font-mono text-slate-800">lucas2017</span>,
          puis transforme-le en une phrase secrète rigolote que seul un humain peut retenir.
        </p>
      </div>

      {/* Input Area */}
      <div className="space-y-3">
        <label htmlFor="password-lab-input" className="block text-xs font-semibold text-slate-700">
          Phrase secrète à tester (rien n’est envoyé sur Internet)
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              id="password-lab-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tape ta phrase secrète..."
              className="w-full font-mono text-base px-4 py-3 pr-11 rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061] focus:border-[#168061]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 rounded-md cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={handleGeneratePassphrase}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" aria-hidden="true" />
            <span>Idée de phrase</span>
          </button>
          <button
            type="button"
            onClick={() => setPassword('lucas2017')}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Réinitialiser avec un exemple faible"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </div>

      {/* Live Strength Gauge (Dual-coded: color + icon + explicit text) */}
      <div className={`p-4 rounded-xl border ${level.bg} space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className={`inline-flex items-center gap-2 text-sm font-semibold ${level.textColor}`}>
            {level.strong ? (
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{level.label}</span>
          </div>
          <span className="text-xs font-medium text-slate-600 tabular-nums">
            Longueur : {password.length} caractères
          </span>
        </div>

        <div className="w-full h-2.5 bg-white/80 rounded-full overflow-hidden border border-slate-200/80">
          <div
            className={`h-full rounded-full transition-all duration-200 ${level.barWidth} ${level.barColor}`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
          <span>
            Temps estimé pour un ordinateur pirate :{' '}
            <strong className="font-semibold text-slate-900">{level.time}</strong>
          </span>
          {isCommon && (
            <span className="font-semibold text-red-700">
              Attention : contient un prénom ou un mot trop courant
            </span>
          )}
        </div>
      </div>

      {/* Criteria Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {criteria.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm ${
              item.ok
                ? 'bg-emerald-50/50 border-emerald-200 text-slate-900'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                item.ok ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}
              aria-hidden="true"
            >
              <Check className="w-3 h-3" />
            </span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
