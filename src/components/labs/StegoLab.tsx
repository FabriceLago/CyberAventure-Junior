import { useEffect, useRef, useState } from 'react';
import { Check, Download, Upload, Eye, Lock, AlertTriangle } from 'lucide-react';
import {
  decodeMessageFromPngUrl,
  drawCoverCardToCanvas,
  encodeMessageIntoCanvas,
} from '../../utils/stegoLsb';
import { validateImageUpload } from '../../utils/fileValidation';

interface StegoLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

export function StegoLab({ isCompleted, onComplete }: StegoLabProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [secretText, setSecretText] = useState('RENDEZ-VOUS AU PHARE 42');
  const [encodedUrl, setEncodedUrl] = useState<string | null>(null);
  const [decodedResult, setDecodedResult] = useState<string | null>(null);
  const [decodeStatus, setDecodeStatus] = useState<'idle' | 'found' | 'not_found'>('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [hasEncoded, setHasEncoded] = useState(false);

  useEffect(() => {
    if (mode === 'encode' && canvasRef.current) {
      drawCoverCardToCanvas(canvasRef.current);
    }
  }, [mode]);

  const handleEncode = () => {
    if (!canvasRef.current) return;
    const clean = secretText.trim() || 'MISSION CYBER';
    const pngDataUrl = encodeMessageIntoCanvas(canvasRef.current, clean);
    setEncodedUrl(pngDataUrl);
    setHasEncoded(true);
  };

  const handleDownloadPng = () => {
    if (!encodedUrl) return;
    const a = document.createElement('a');
    a.href = encodedUrl;
    a.download = 'image_secrete_cyberaventure.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDecodeUrl = async (url: string) => {
    const found = await decodeMessageFromPngUrl(url);
    if (found !== null) {
      setDecodedResult(found);
      setDecodeStatus('found');
      if (!isCompleted) {
        onComplete();
      }
    } else {
      setDecodedResult(null);
      setDecodeStatus('not_found');
    }
  };

  const handleUploadPngToDecode = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const check = await validateImageUpload(file, { pngOnly: true });
    if (!check.ok) {
      setUploadError(check.error || 'Fichier PNG refusé.');
      e.target.value = '';
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    try {
      await handleDecodeUrl(objectUrl);
    } finally {
      URL.revokeObjectURL(objectUrl);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#132620]">
            Défi 11 : Stéganographie réelle (Message caché dans un PNG)
          </h3>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            La stéganographie cache un vrai message dans les tout derniers bits des pixels d’une
            image (méthode <span className="font-mono text-[#132620]">LSB</span>). L’image paraît
            identique à l’œil nu, mais ton secret voyage dedans !
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('encode')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'encode'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            1. Cacher un secret
          </button>
          <button
            type="button"
            onClick={() => setMode('decode')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'decode'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            2. Extraire le secret
          </button>
        </div>
      </div>

      {mode === 'encode' ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-5 space-y-3">
            <canvas
              ref={canvasRef}
              width={320}
              height={210}
              className="w-full rounded-xl border border-[#E2ECE7] bg-[#E6F4EE]"
            />
            {encodedUrl && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Télécharger le PNG secret</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('decode');
                    handleDecodeUrl(encodedUrl);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Vérifier en décodant cette image</span>
                </button>
              </div>
            )}
          </div>

          <div className="md:col-span-7 space-y-4">
            <div>
              <label htmlFor="stego-secret-input" className="block text-xs font-semibold text-[#132620]">
                Message secret à dissimuler dans les pixels (max 80 caractères)
              </label>
              <input
                id="stego-secret-input"
                type="text"
                maxLength={80}
                value={secretText}
                onChange={(e) => setSecretText(e.target.value)}
                className="mt-2 w-full font-mono text-sm px-4 py-3 rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
              />
            </div>

            <button
              type="button"
              onClick={handleEncode}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Cacher le message dans l’image</span>
            </button>

            {hasEncoded && (
              <div className="p-4 rounded-xl bg-[#E6F4EE]/70 border border-[#B6D9CA] text-xs text-[#0F5C45] space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Message gravé dans les pixels invisibles !</span>
                </p>
                <p className="text-[#2A3E36]">
                  Tu peux télécharger ce PNG et l’envoyer à un parent, ou cliquer sur « Vérifier en
                  décodant cette image » pour valider le défi.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-[#C5D6CE] bg-[#F7FAF8] hover:bg-[#E6F4EE]/50 transition-colors cursor-pointer text-center">
              <Upload className="w-5 h-5 text-[#168061]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#132620]">
                Importer un PNG secret (max 5 Mo)
              </span>
              <input
                type="file"
                accept="image/png"
                onChange={handleUploadPngToDecode}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              disabled={!encodedUrl}
              onClick={() => encodedUrl && handleDecodeUrl(encodedUrl)}
              className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border border-[#E2ECE7] bg-white hover:bg-[#F5FAF7] disabled:opacity-50 transition-colors cursor-pointer text-center"
            >
              <Eye className="w-5 h-5 text-[#168061]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#132620]">
                {encodedUrl
                  ? 'Décoder la carte PNG que tu viens de créer'
                  : 'Crée d’abord une image dans l’onglet 1'}
              </span>
            </button>
          </div>
          {uploadError && (
            <p className="text-xs font-semibold text-[#B42318]" role="status">
              {uploadError}
            </p>
          )}

          {decodeStatus === 'found' && decodedResult !== null && (
            <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] space-y-1.5">
              <p className="text-xs font-semibold text-[#0F5C45] flex items-center gap-1.5">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Message secret extrait des pixels PNG !</span>
              </p>
              <p className="font-mono text-lg font-bold text-[#132620]">{decodedResult}</p>
            </div>
          )}

          {decodeStatus === 'not_found' && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <span>
                Aucun message CyberAventure trouvé dans cette image PNG. Assure-toi d’utiliser un
                PNG non compressé généré ici.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
