import { useState } from 'react';
import { Lock, LockOpen, Send, Check, AlertTriangle, Eye, KeyRound } from 'lucide-react';

interface HttpsJourneyLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface CryptoPacketResult {
  ciphertextHex: string;
  ivHex: string;
  keyFingerprintHex: string;
  decryptedText: string;
  usedRealWebCrypto: boolean;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function encryptAndDecryptRealAesGcm(plainText: string): Promise<CryptoPacketResult> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    // Generate a real ephemeral 256-bit AES-GCM key
    const key = await window.crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const cipherBuffer = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoder.encode(plainText)
    );
    const rawKeyBuffer = await window.crypto.subtle.exportKey('raw', key);
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipherBuffer
    );

    return {
      ciphertextHex: bytesToHex(new Uint8Array(cipherBuffer)),
      ivHex: bytesToHex(iv),
      keyFingerprintHex: bytesToHex(new Uint8Array(rawKeyBuffer).slice(0, 8)),
      decryptedText: decoder.decode(decryptedBuffer),
      usedRealWebCrypto: true,
    };
  }

  // Fallback only if browser runs without secure context Web Crypto
  return {
    ciphertextHex: bytesToHex(new TextEncoder().encode(plainText).map((b, i) => b ^ (0x5a + i))),
    ivHex: '00112233445566778899aabb',
    keyFingerprintHex: 'fallback-local',
    decryptedText: plainText,
    usedRealWebCrypto: false,
  };
}

export function HttpsJourneyLab({ isCompleted, onComplete }: HttpsJourneyLabProps) {
  const [protocol, setProtocol] = useState<'http' | 'https'>('http');
  const [message, setMessage] = useState('Mon code : DragonBleu42');
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [testedProtocols, setTestedProtocols] = useState<string[]>([]);
  const [cryptoResult, setCryptoResult] = useState<CryptoPacketResult | null>(null);
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    const payload = message.trim() || 'DragonBleu42';
    setIsSending(true);
    setStep(1);

    let result: CryptoPacketResult | null = null;
    if (protocol === 'https') {
      result = await encryptAndDecryptRealAesGcm(payload);
      setCryptoResult(result);
    } else {
      setCryptoResult(null);
    }

    window.setTimeout(() => setStep(2), 400);
    window.setTimeout(() => {
      setStep(3);
      setIsSending(false);
      setTestedProtocols((prev) => {
        const next = prev.includes(protocol) ? prev : [...prev, protocol];
        if (next.includes('http') && next.includes('https') && !isCompleted) {
          onComplete();
        }
        return next;
      });
    }, 900);
  };

  const isSecure = protocol === 'https';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#132620]">
            Défi 6 : Comment voyage un message (HTTP vs HTTPS)
          </h3>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            En mode <strong className="font-semibold text-[#132620]">HTTPS</strong>, ton navigateur
            exécute un vrai chiffrement{' '}
            <span className="font-mono text-[#132620]">AES-GCM 256 bits</span> (Web Crypto API)
            avec une nouvelle clé et un vecteur aléatoire à chaque envoi !
          </p>
        </div>

        <div className="text-xs font-medium text-[#5A6E66] tabular-nums">
          Comparaison : {testedProtocols.length} / 2 modes testés
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl"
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
                  : 'text-[#5A6E66] hover:text-[#132620]'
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
                  ? 'bg-white text-[#0F5C45] shadow-xs'
                  : 'text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>HTTPS (AES-GCM 256)</span>
            </button>
          </div>

          <span className="font-mono text-xs text-[#5A6E66]">
            Adresse :{' '}
            <strong className={isSecure ? 'text-[#168061]' : 'text-amber-700'}>
              {protocol}://mon-jeu-prefere.fr
            </strong>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            aria-label="Message secret à envoyer"
            maxLength={40}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setStep(0);
            }}
            className="flex-1 font-mono text-sm px-4 py-3 rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
          />
          <button
            type="button"
            disabled={isSending}
            onClick={handleSend}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{isSending ? 'Chiffrement...' : 'Envoyer le message'}</span>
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
          <p className="text-xs font-semibold text-[#132620]">1. Ton ordinateur</p>
          <p className="mt-1 text-xs text-[#5A6E66]">
            {isSecure
              ? 'Chiffre les octets avec une clé AES-256.'
              : 'Envoie le texte directement en clair.'}
          </p>
          <div className="mt-3 p-2.5 rounded-lg bg-white border border-[#E2ECE7] font-mono text-[11px] text-[#132620] break-all">
            {step >= 1
              ? isSecure && cryptoResult
                ? cryptoResult.ciphertextHex
                : message
              : 'Prêt à partir...'}
          </div>
        </div>

        {/* Node 2: Public Wi-Fi Observer */}
        <div
          className={`p-4 rounded-xl border transition-colors ${
            step >= 2
              ? isSecure
                ? 'bg-[#E6F4EE]/70 border-[#B6D9CA]'
                : 'bg-red-50/80 border-red-300'
              : 'bg-[#F7FAF8] border-[#E2ECE7]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#132620]">2. Wi-Fi public (Curieux)</p>
            <Eye className="w-3.5 h-3.5 text-[#5A6E66] shrink-0" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-[#5A6E66]">Paquet hexadécimal ou texte intercepté :</p>
          <div className="mt-3 p-2.5 rounded-lg bg-white border border-[#E2ECE7] font-mono text-[11px] break-all">
            {step >= 2 ? (
              isSecure && cryptoResult ? (
                <span className="text-[#0F5C45]">{cryptoResult.ciphertextHex}</span>
              ) : (
                <span className="text-red-700 font-semibold">{message}</span>
              )
            ) : (
              <span className="text-[#89A096]">En écoute...</span>
            )}
          </div>
          {step >= 2 && (
            <p
              className={`mt-2 text-xs font-semibold flex items-center gap-1 ${
                isSecure ? 'text-[#0F5C45]' : 'text-red-800'
              }`}
            >
              {isSecure ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Octets chiffrés illisibles !</span>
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
            step >= 3 ? 'bg-[#E6F4EE]/60 border-[#B6D9CA]' : 'bg-[#F7FAF8] border-[#E2ECE7]'
          }`}
        >
          <p className="text-xs font-semibold text-[#132620]">3. Serveur du jeu</p>
          <p className="mt-1 text-xs text-[#5A6E66]">
            {isSecure
              ? 'Déchiffre le paquet grâce à la clé secrète.'
              : 'Reçoit le message tel quel.'}
          </p>
          <div className="mt-3 p-2.5 rounded-lg bg-white border border-[#E2ECE7] font-mono text-xs text-[#132620] break-all">
            {step >= 3
              ? isSecure && cryptoResult
                ? cryptoResult.decryptedText
                : message
              : 'En attente de réception...'}
          </div>
        </div>
      </div>

      {/* Real Web Crypto Technical Proof Strip */}
      {isSecure && cryptoResult && step >= 2 && (
        <div className="p-3.5 rounded-xl bg-[#F3F7F5] border border-[#DCE8E2] text-xs text-[#2A3E36] space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-[#0F5C45]">
            <KeyRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {cryptoResult.usedRealWebCrypto
                ? 'Vrai chiffrement AES-GCM 256 bits exécuté par ton navigateur'
                : 'Chiffrement local de démonstration'}
            </span>
          </div>
          <p className="font-mono text-[11px] text-[#5A6E66] break-all">
            Empreinte clé : {cryptoResult.keyFingerprintHex}… · IV aléatoire (96 bits) :{' '}
            {cryptoResult.ivHex}
          </p>
          <p className="text-[11px] text-[#5A6E66]">
            Essaie de cliquer une deuxième fois sur « Envoyer le message » sans changer ton texte :
            le code hexadécimal change totalement grâce à l’IV aléatoire !
          </p>
        </div>
      )}

      {testedProtocols.includes('http') && testedProtocols.includes('https') && (
        <div className="p-3.5 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-sm text-[#0F5C45] flex items-center gap-2 font-semibold">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Tu as comparé HTTP en clair et le vrai chiffrement AES-GCM de HTTPS.
          </span>
        </div>
      )}
    </div>
  );
}
