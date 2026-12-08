import { useEffect, useState } from 'react';
import { Check, AlertTriangle, Fingerprint, RotateCcw } from 'lucide-react';

interface Sha256LabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

const OFFICIAL_TEXT = 'jeu=CyberChateau; pieces=10; version=1.0; officiel=oui';

async function computeRealSha256Hex(text: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const buffer = await window.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(text)
    );
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return 'webcrypto-indisponible';
}

export function Sha256Lab({ isCompleted, onComplete }: Sha256LabProps) {
  const [officialHash, setOfficialHash] = useState('');
  const [copyText, setCopyText] = useState(OFFICIAL_TEXT);
  const [copyHash, setCopyHash] = useState('');

  useEffect(() => {
    let active = true;
    computeRealSha256Hex(OFFICIAL_TEXT).then((hash) => {
      if (active) setOfficialHash(hash);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    computeRealSha256Hex(copyText).then((hash) => {
      if (!active) return;
      setCopyHash(hash);
      if (officialHash && hash && hash !== officialHash && !isCompleted) {
        onComplete();
      }
    });
    return () => {
      active = false;
    };
  }, [copyText, officialHash, isCompleted, onComplete]);

  const isIdentical = Boolean(officialHash && copyHash && officialHash === copyHash);

  let changedChars = 0;
  if (officialHash.length === 64 && copyHash.length === 64) {
    for (let i = 0; i < 64; i++) {
      if (officialHash[i] !== copyHash[i]) changedChars++;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#132620]">
            Défi 10 : L’empreinte numérique SHA-256
          </h3>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Ton navigateur calcule ici un vrai hachage{' '}
            <span className="font-mono text-[#132620]">SHA-256</span>. Modifie ne serait-ce qu’une
            seule lettre ou un chiffre dans la copie ci-dessous pour observer l’effet avalanche !
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCopyText(OFFICIAL_TEXT)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Remettre à l’identique</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Official File */}
        <div className="p-4 rounded-xl border border-[#E2ECE7] bg-[#F7FAF8] space-y-3">
          <p className="text-xs font-semibold text-[#132620]">
            1. Fichier officiel de l’éditeur (référence)
          </p>
          <div className="p-3 rounded-lg bg-white border border-[#E2ECE7] font-mono text-xs text-[#2A3E36] break-all">
            {OFFICIAL_TEXT}
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#5A6E66] flex items-center gap-1.5">
              <Fingerprint className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              <span>Empreinte SHA-256 officielle (64 caractères) :</span>
            </p>
            <p className="mt-1.5 p-2.5 rounded-lg bg-white border border-[#E2ECE7] font-mono text-[11px] text-[#0F5C45] break-all leading-relaxed">
              {officialHash || 'Calcul...'}
            </p>
          </div>
        </div>

        {/* Editable Copy */}
        <div className="p-4 rounded-xl border border-[#E2ECE7] bg-white space-y-3">
          <label htmlFor="sha256-copy-input" className="block text-xs font-semibold text-[#132620]">
            2. Copie téléchargée (essaie de changer 1 caractère !)
          </label>
          <input
            id="sha256-copy-input"
            type="text"
            value={copyText}
            onChange={(e) => setCopyText(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#F7FAF8] border border-[#C5D6CE] font-mono text-xs text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
          />
          <div>
            <p className="text-[11px] font-medium text-[#5A6E66] flex items-center gap-1.5">
              <Fingerprint className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              <span>Empreinte SHA-256 de la copie :</span>
            </p>
            <p
              className={`mt-1.5 p-2.5 rounded-lg border font-mono text-[11px] break-all leading-relaxed ${
                isIdentical
                  ? 'bg-[#E6F4EE]/60 border-[#B6D9CA] text-[#0F5C45]'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              {copyHash || 'Calcul...'}
            </p>
          </div>
        </div>
      </div>

      {/* Live Integrity Comparison */}
      <div
        className={`p-4 rounded-xl border text-sm space-y-1.5 ${
          isIdentical
            ? 'bg-[#E6F4EE]/80 border-[#B6D9CA] text-[#0F5C45]'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
          <span className="inline-flex items-center gap-2">
            {isIdentical ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Empreintes identiques — Le fichier est 100 % intact</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                <span>Alerte intégrité — Le fichier a été modifié !</span>
              </>
            )}
          </span>
          <span className="font-mono text-xs tabular-nums">
            Différence : {changedChars} / 64 caractères
          </span>
        </div>
        <p className="text-xs leading-relaxed opacity-90">
          {isIdentical
            ? 'Change maintenant « pieces=10 » en « pieces=99 » (ou ajoute juste un espace) pour voir toute l’empreinte exploser.'
            : 'Incroyable ! Un changement minuscule a bouleversé presque toute l’empreinte. Impossible pour un tricheur ou un virus de modifier un jeu sans se faire repérer !'}
        </p>
      </div>
    </div>
  );
}
