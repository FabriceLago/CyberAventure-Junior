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

const COMMON_WEAK = [
  '123456',
  'azerty',
  'qwerty',
  'password',
  'motdepasse',
  'roblox',
  'minecraft',
  'lucas',
  'admin',
];

// Real combinatorial crack-time calculation assuming 10 billion guesses/sec (modern GPU rig)
const GUESSES_PER_SECOND = 1e10;

function formatCombinations(log10Value: number): string {
  if (!Number.isFinite(log10Value) || log10Value <= 0) return '0';
  if (log10Value < 6) {
    return Math.round(Math.pow(10, log10Value)).toLocaleString('fr-FR');
  }
  if (log10Value < 9) {
    return `${(Math.pow(10, log10Value) / 1e6).toFixed(1).replace('.', ',')} millions`;
  }
  if (log10Value < 12) {
    return `${(Math.pow(10, log10Value) / 1e9).toFixed(1).replace('.', ',')} milliards`;
  }
  const exp = Math.floor(log10Value);
  const mantissa = Math.pow(10, log10Value - exp).toFixed(1).replace('.', ',');
  return `${mantissa} × 10^${exp}`;
}

function formatCrackDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0.001) return 'Moins d’une milliseconde';
  if (seconds < 1) return `${Math.round(seconds * 1000)} millisecondes`;
  if (seconds < 60) return `${Math.round(seconds)} secondes`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} heures`;
  if (seconds < 86400 * 365) return `${Math.round(seconds / 86400)} jours`;
  const years = seconds / (86400 * 365.25);
  if (years < 1000) return `${Math.round(years)} ans`;
  if (years < 1e6) return `${Math.round(years / 1000)} milliers d’années`;
  if (years < 1e9) return `${Math.round(years / 1e6)} millions d’années`;
  if (years < 13.8e9) return `${(years / 1e9).toFixed(1).replace('.', ',')} milliards d’années`;
  return 'Plus longtemps que l’âge de l’univers';
}

export function PasswordLab({ isCompleted, onComplete }: PasswordLabProps) {
  const [password, setPassword] = useState('lucas2017');
  const [showPassword, setShowPassword] = useState(true);

  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const hasUpperAndLower = hasLower && hasUpper;
  const lengthOk = length >= 12;
  const isCommon = COMMON_WEAK.some((w) => password.toLowerCase().includes(w));

  // Real alphabet pool size N
  const poolSize =
    (hasLower ? 26 : 0) +
    (hasUpper ? 26 : 0) +
    (hasDigit ? 10 : 0) +
    (hasSymbol ? 33 : 0);

  // Real entropy in bits: E = L * log2(N)
  const rawEntropyBits = poolSize > 0 && length > 0 ? length * Math.log2(poolSize) : 0;
  // Dictionary penalty if a common word is inside a short password
  const effectiveEntropyBits =
    isCommon && length < 14 ? Math.min(rawEntropyBits, 24) : rawEntropyBits;

  const log10Combinations = effectiveEntropyBits * Math.LOG10E * Math.LN2;
  const estimatedSeconds =
    effectiveEntropyBits > 0
      ? Math.pow(2, Math.min(effectiveEntropyBits, 120)) / (2 * GUESSES_PER_SECOND)
      : 0;

  const isStrong = effectiveEntropyBits >= 65 && lengthOk && !isCommon;
  const isMedium = !isStrong && effectiveEntropyBits >= 38;

  const level = isStrong
    ? {
        label: 'Très fort — Coffre imprenable',
        barWidth: 'w-full',
        barColor: 'bg-[#168061]',
        textColor: 'text-[#0F5C45]',
        bg: 'bg-[#E6F4EE]/80 border-[#B6D9CA]',
      }
    : isMedium
    ? {
        label: 'Moyen — Ajoute quelques caractères',
        barWidth: 'w-2/3',
        barColor: 'bg-amber-500',
        textColor: 'text-amber-900',
        bg: 'bg-amber-50 border-amber-200',
      }
    : {
        label: 'Fragile — Un robot le devine très vite',
        barWidth: 'w-1/4',
        barColor: 'bg-red-600',
        textColor: 'text-red-800',
        bg: 'bg-red-50 border-red-200',
      };

  useEffect(() => {
    if (isStrong && !isCompleted) {
      onComplete();
    }
  }, [isStrong, isCompleted, onComplete]);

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
        <h3 className="text-xl font-bold text-[#132620]">
          Défi 1 : Forger un mot de passe imprenable
        </h3>
        <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
          Ce calculateur mesure réellement le nombre mathématique de combinaisons (
          <span className="font-mono text-[#132620]">N^L</span>) et l’entropie en bits face à un
          robot testant 10 milliards de mots par seconde.
        </p>
      </div>

      {/* Input Area */}
      <div className="space-y-3">
        <label htmlFor="password-lab-input" className="block text-xs font-semibold text-[#132620]">
          Phrase secrète à analyser (100 % locale, jamais envoyée)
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
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#5A6E66] hover:text-[#132620] rounded-md cursor-pointer"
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
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 text-sm font-medium text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Réinitialiser avec un exemple faible"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </div>

      {/* Live Strength & Real Math Entropy Panel */}
      <div className={`p-4 rounded-xl border ${level.bg} space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className={`inline-flex items-center gap-2 text-sm font-semibold ${level.textColor}`}>
            {isStrong ? (
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{level.label}</span>
          </div>
          <span className="text-xs font-mono font-semibold text-[#132620] tabular-nums">
            Entropie : {Math.round(effectiveEntropyBits)} bits
          </span>
        </div>

        <div className="w-full h-2.5 bg-white/85 rounded-full overflow-hidden border border-[#DCE8E2]">
          <div
            className={`h-full rounded-full transition-all duration-200 ${level.barWidth} ${level.barColor}`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-[#2A3E36] tabular-nums">
          <div className="bg-white/80 rounded-lg px-3 py-2 border border-white">
            <span className="block text-[11px] text-[#5A6E66]">Alphabet utilisé (N)</span>
            <strong className="font-mono text-[#132620]">{poolSize} caractères</strong>
          </div>
          <div className="bg-white/80 rounded-lg px-3 py-2 border border-white">
            <span className="block text-[11px] text-[#5A6E66]">Combinaisons (N^L)</span>
            <strong className="font-mono text-[#132620]">
              {formatCombinations(log10Combinations)}
            </strong>
          </div>
          <div className="bg-white/80 rounded-lg px-3 py-2 border border-white">
            <span className="block text-[11px] text-[#5A6E66]">Temps estimé (10 Md/s)</span>
            <strong className="text-[#132620]">{formatCrackDuration(estimatedSeconds)}</strong>
          </div>
        </div>

        {isCommon && (
          <p className="text-xs font-semibold text-red-700">
            Alerte dictionnaire : contient un prénom ou un mot très courant (testé en premier par
            les robots).
          </p>
        )}
      </div>

      {/* Criteria Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {criteria.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm ${
              item.ok
                ? 'bg-[#E6F4EE]/60 border-[#B6D9CA] text-[#132620]'
                : 'bg-[#F7FAF8] border-[#E2ECE7] text-[#5A6E66]'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                item.ok ? 'bg-[#168061] text-white' : 'bg-[#DCE8E2] text-[#5A6E66]'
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
