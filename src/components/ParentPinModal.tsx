import { useState } from 'react';
import { Lock, AlertTriangle, X } from 'lucide-react';
import { hashPinSha256 } from '../utils/kidAudio';

interface ParentPinModalProps {
  mode: 'unlock-parent' | 'confirm-reset';
  expectedPinHash: string | null;
  profileLabel: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ParentPinModal({
  mode,
  expectedPinHash,
  profileLabel,
  onSuccess,
  onCancel,
}: ParentPinModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const requiresPin = Boolean(expectedPinHash);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!requiresPin) {
      onSuccess();
      return;
    }

    if (!/^\d{4}$/.test(pinInput)) {
      setError('Saisissez les 4 chiffres du code parent.');
      return;
    }

    setChecking(true);
    try {
      const hashed = await hashPinSha256(pinInput);
      if (hashed !== expectedPinHash) {
        setError('Code parent incorrect.');
        setPinInput('');
        return;
      }
      onSuccess();
    } finally {
      setChecking(false);
    }
  };

  const isReset = mode === 'confirm-reset';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#132620]/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-gate-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2ECE7] p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isReset
                  ? 'bg-[#FEF3F2] text-[#B42318]'
                  : 'bg-[#E6F4EE] text-[#168061]'
              }`}
            >
              {isReset ? (
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
            </span>
            <div>
              <p className="text-xs font-semibold text-[#5A6E66]">
                {isReset ? 'Protection anti-effacement' : 'Espace réservé au parent'}
              </p>
              <h2 id="parent-gate-title" className="text-base font-bold text-[#132620]">
                {isReset
                  ? `Réinitialiser le carnet « ${profileLabel} » ?`
                  : 'Code parent requis'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fermer"
            className="p-1.5 rounded-lg text-[#5A6E66] hover:bg-[#F3F7F5] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-[#2A3E36] leading-relaxed">
          {isReset
            ? 'Cette action remet à zéro les défis réussis, les objectifs du parcours, les créations et l’historique de ce profil enfant. Pensez à exporter une sauvegarde JSON avant si vous souhaitez la garder.'
            : 'Le mode Enfant seul est activé. Saisissez votre code parent à 4 chiffres pour ouvrir le Guide parent et les réglages.'}
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {requiresPin && (
            <div>
              <label
                htmlFor="parent-pin-verify"
                className="block text-xs font-semibold text-[#132620]"
              >
                Code PIN parent (4 chiffres)
              </label>
              <input
                id="parent-pin-verify"
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setError(null);
                }}
                placeholder="••••"
                className="mt-1.5 w-full px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-[#B42318]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-semibold text-[#5A6E66] hover:text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={checking}
              className={`px-4 py-2 text-xs font-semibold text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 ${
                isReset
                  ? 'bg-[#D92D20] hover:bg-[#B42318]'
                  : 'bg-[#168061] hover:bg-[#11694F]'
              }`}
            >
              {isReset ? 'Confirmer la réinitialisation' : 'Déverrouiller'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
