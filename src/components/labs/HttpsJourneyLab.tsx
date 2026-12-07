import { useState } from 'react';
import { Lock, LockOpen, Send, Check, AlertTriangle, Eye } from 'lucide-react';

interface HttpsJourneyLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

function scramblePreview(text: string): string {
  const palette = 'aB7#k9Q2xM!4pZ8vR5wE3nT6y';
  const clean = text.trim() || 'DragonBleu42';
  let out = '';
  for (let i = 0; i < Math.min(clean.length + 6, 22); i++) {
    const code = clean.charCodeAt(i % clean.length) + i * 7;
    out += palette[code % palette.length];
  }
  return out;
}

export function HttpsJourneyLab({ isCompleted, onComplete }: HttpsJourneyLabProps) {
  const [protocol, setProtocol] = useState<'http' | 'https'>('http');
  const [message, setMessage] = useState('Mon code : DragonBleu42');
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [testedProtocols, setTestedProtocols] = useState<string[]>([]);

  const handleSend = () => {
    setStep(1);
    window.setTimeout(() => setStep(2), 450);
    window.setTimeout(() => {
      setStep(3);
      setTestedProtocols((prev) => {
        const next = prev.includes(protocol) ? prev : [...prev, protocol];
        if (next.includes('http') && next.includes('https') && !isCompleted) {
          onComplete();
        }
        return next;
      });
    }, 950);
  };

  const encryptedSample = scramblePreview(message);
  const isSecure = protocol === 'https';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Défi 6 : Comment voyage un message (HTTP vs HTTPS)
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Envoie ton message d’abord en <strong className="font-semibold text-slate-800">HTTP</strong>,
            puis en <strong className="font-semibold text-slate-800">HTTPS</strong> pour observer ce
            qu’un curieux sur un Wi-Fi public peut intercepter en chemin.
          </p>
        </div>

        <div className="text-xs font-medium text-slate-600 tabular-nums">
          Comparaison : {testedProtocols.length} / 2 modes testés
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
            role="tablist"
            aria-label="Choisir le protocole réseau"
          >
            <button
              type="button"
              role="tab"
              aria-selected={protocol === 'http'}
              onClick={() => {
                setProtocol('http');
                setStep(0);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                protocol === 'http'
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LockOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>HTTP (Sans cadenas)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={protocol === 'https'}
              onClick={() => {
                setProtocol('https');
                setStep(0);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                protocol === 'https'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>HTTPS (Cadenas chiffré)</span>
            </button>
          </div>

          <span className="font-mono text-xs text-slate-600">
            Adresse :{' '}
            <strong className={isSecure ? 'text-emerald-700' : 'text-amber-700'}>
              {protocol}://mon-jeu-prefere.fr
            </strong>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            aria-label="Message secret à envoyer"
            maxLength={36}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setStep(0);
            }}
            className="flex-1 font-mono text-sm px-4 py-3 rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
          />
          <button
            type="button"
            onClick={handleSend}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Envoyer le message</span>
          </button>
        </div>
      </div>

      {/* 3-Node Network Flow Visualization */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Node 1: Sender */}
        <div
          className={`p-4 rounded-xl border transition-colors ${
            step >= 1 ? 'bg-[#E6F4EE]/70 border-[#B6D9CA]' : 'bg-[#F7FAF8] border-[#E2ECE7]'
          }`}
        >
          <p className="text-xs font-semibold text-slate-900">1. Ton ordinateur</p>
          <p className="mt-1 text-xs text-slate-500">
            {isSecure ? 'Ferme le message dans un coffre chiffré.' : 'Envoie le message tel quel.'}
          </p>
          <div className="mt-3 p-2.5 rounded-lg bg-white border border-slate-200 font-mono text-xs text-slate-800 break-all">
            {step >= 1 ? (isSecure ? encryptedSample : message) : 'Prêt à partir...'}
          </div>
        </div>

        {/* Node 2: Public Wi-Fi Observer */}
        <div
          className={`p-4 rounded-xl border transition-colors ${
            step >= 2
              ? isSecure
                ? 'bg-emerald-50/70 border-emerald-300'
                : 'bg-red-50/80 border-red-300'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-900">2. Wi-Fi public (Curieux)</p>
            <Eye className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-slate-600">Ce qu’un observateur capte sur le réseau :</p>
          <div className="mt-3 p-2.5 rounded-lg bg-white border border-slate-200 font-mono text-xs break-all">
            {step >= 2 ? (
              isSecure ? (
                <span className="text-emerald-800">{encryptedSample}</span>
              ) : (
                <span className="text-red-700 font-semibold">{message}</span>
              )
            ) : (
              <span className="text-slate-400">En écoute...</span>
            )}
          </div>
          {step >= 2 && (
            <p
              className={`mt-2 text-xs font-semibold flex items-center gap-1 ${
                isSecure ? 'text-emerald-800' : 'text-red-800'
              }`}
            >
              {isSecure ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Illisible sans la clé !</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Attention : lu en clair !</span>
                </>
              )}
            </p>
          )}
        </div>

        {/* Node 3: Destination Server */}
        <div
          className={`p-4 rounded-xl border transition-colors ${
            step >= 3 ? 'bg-emerald-50/60 border-emerald-300' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <p className="text-xs font-semibold text-slate-900">3. Serveur du jeu</p>
          <p className="mt-1 text-xs text-slate-500">
            {isSecure ? 'Ouvre le coffre avec sa clé secrète.' : 'Reçoit le texte en clair.'}
          </p>
          <div className="mt-3 p-2.5 rounded-lg bg-white border border-slate-200 font-mono text-xs text-slate-900 break-all">
            {step >= 3 ? message : 'En attente de réception...'}
          </div>
        </div>
      </div>

      {testedProtocols.includes('http') && testedProtocols.includes('https') && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2 font-semibold">
          <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Tu sais maintenant pourquoi il faut toujours vérifier le « https:// » avant
            de se connecter.
          </span>
        </div>
      )}
    </div>
  );
}
