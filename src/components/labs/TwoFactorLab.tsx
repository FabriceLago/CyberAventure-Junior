import { useEffect, useState } from 'react';
import { Check, Smartphone, ShieldAlert, ShieldCheck, Lock } from 'lucide-react';

interface TwoFactorLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

const SHARED_SECRET = 'CYBERAVENTURE-2FA-TOTP-SECRET';

async function computeTotpCode(timeWindow: number): Promise<string> {
  const input = `${SHARED_SECRET}:${timeWindow}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    const bytes = new Uint8Array(digest);
    const num = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
    return String(num % 1000000).padStart(6, '0');
  }
  const fallback = ((timeWindow * 2654435761) >>> 0) % 1000000;
  return String(fallback).padStart(6, '0');
}

export function TwoFactorLab({ isCompleted, onComplete }: TwoFactorLabProps) {
  const [liveCode, setLiveCode] = useState('000000');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [pirateBlocked, setPirateBlocked] = useState(isCompleted);
  const [codeInput, setCodeInput] = useState('');
  const [loginStatus, setLoginStatus] = useState<'idle' | 'wrong' | 'success'>(
    isCompleted ? 'success' : 'idle'
  );

  useEffect(() => {
    let active = true;
    const tick = async () => {
      const nowSec = Math.floor(Date.now() / 1000);
      const windowIdx = Math.floor(nowSec / 30);
      const remaining = 30 - (nowSec % 30);
      const code = await computeTotpCode(windowIdx);
      if (active) {
        setLiveCode(code);
        setSecondsLeft(remaining);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const handlePirateAttempt = () => {
    setPirateBlocked(true);
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.replace(/\s+/g, '');
    if (cleaned === liveCode) {
      setLoginStatus('success');
      if (!isCompleted) {
        onComplete();
      }
    } else {
      setLoginStatus('wrong');
    }
  };

  const formattedCode = `${liveCode.slice(0, 3)} ${liveCode.slice(3)}`;
  const pct = (secondsLeft / 30) * 100;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-[#132620]">
          Défi 12 : La Double Authentification (2FA)
        </h3>
        <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
          Un pirate a réussi à deviner le mot de passe d’un compte de jeu ! Découvre comment le code
          temporaire à 6 chiffres (renouvelé toutes les 30 secondes) le bloque à la porte.
        </p>
      </div>

      {/* Step 1: Pirate tries without 2FA */}
      <div className="p-4 rounded-xl border border-[#E2ECE7] bg-[#F7FAF8] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#168061]">
              Étape 1 · Simulation d’une tentative pirate
            </p>
            <p className="text-sm font-semibold text-[#132620] mt-0.5">
              Le pirate connaît déjà le mot de passe <span className="font-mono">Dragon42!</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handlePirateAttempt}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tester l’attaque sans téléphone</span>
          </button>
        </div>

        {pirateBlocked && (
          <div className="p-3 rounded-lg bg-[#E6F4EE] border border-[#B6D9CA] text-xs text-[#0F5C45] flex items-center gap-2 font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Pirate bloqué ! Même avec le bon mot de passe, impossible d’entrer sans le code à 6
              chiffres qui change toutes les 30 secondes sur le téléphone du parent.
            </span>
          </div>
        )}
      </div>

      {/* Step 2: Live Parent Phone Authenticator + Login Form */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* Virtual Parent Phone Authenticator */}
        <div className="md:col-span-5 p-5 rounded-xl bg-[#132620] text-white flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2 text-xs text-[#A8DEC9]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Smartphone className="w-4 h-4" aria-hidden="true" />
              <span>Téléphone du parent</span>
            </span>
            <span className="font-mono tabular-nums">{secondsLeft}s</span>
          </div>

          <div className="py-2 text-center">
            <p className="text-[11px] text-[#A8DEC9]">Code temporaire 2FA (TOTP)</p>
            <p className="mt-1 font-mono text-3xl font-bold tracking-widest text-white tabular-nums">
              {formattedCode}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#46B891] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#A8DEC9] text-center">
              Nouveau code généré automatiquement à 0s
            </p>
          </div>
        </div>

        {/* Legitimate User Login Box */}
        <form
          onSubmit={handleVerifyCode}
          className="md:col-span-7 p-5 rounded-xl border border-[#E2ECE7] bg-white flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#168061]">
              Étape 2 · Connexion protégée (avec le parent)
            </p>
            <div className="p-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2ECE7] text-xs text-[#5A6E66] flex items-center justify-between">
              <span>Mot de passe vérifié :</span>
              <span className="font-mono font-semibold text-[#132620]">••••••••• ✓</span>
            </div>

            <div>
              <label htmlFor="totp-code-input" className="block text-xs font-semibold text-[#132620]">
                Entre les 6 chiffres affichés sur le téléphone avant la fin du chrono :
              </label>
              <input
                id="totp-code-input"
                type="text"
                inputMode="numeric"
                maxLength={7}
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (loginStatus === 'wrong') setLoginStatus('idle');
                }}
                placeholder="Ex. 123 456"
                className="mt-1.5 w-full font-mono text-base tracking-widest px-4 py-2.5 rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Valider le code 2FA</span>
            </button>

            {loginStatus === 'wrong' && (
              <p className="text-xs font-semibold text-amber-800">
                Code incorrect ou expiré : recopie exactement les 6 chiffres actuels !
              </p>
            )}

            {loginStatus === 'success' && (
              <p className="text-xs font-semibold text-[#0F5C45] flex items-center gap-1.5">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Accès autorisé ! Le compte est doublement protégé.</span>
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
