import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Download,
  Eye,
  QrCode,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

interface QrCodeLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface QrScenario {
  id: string;
  place: string;
  description: string;
  hiddenUrl: string;
  safe: boolean;
  reason: string;
}

const QR_SCENARIOS: QrScenario[] = [
  {
    id: 'qr-sticker',
    place: 'Borne d’information au musée',
    description:
      'Tu remarques qu’un autocollant QR code tout neuf a été collé par-dessus le vrai panneau du musée.',
    hiddenUrl: 'https://musee-cadeau-login.xyz/promo',
    safe: false,
    reason:
      'Danger ! C’est du « Quishing » : un pirate colle son propre autocollant QR par-dessus l’original pour envoyer vers un faux site (.xyz).',
  },
  {
    id: 'qr-school',
    place: 'Mot imprimé dans le cahier de liaison',
    description:
      'La maîtresse a imprimé un QR code sur la feuille officielle pour voir les photos de la sortie nature avec tes parents.',
    hiddenUrl: 'https://ecole-jules-verne.ac-lyon.fr/sortie-foret',
    safe: true,
    reason:
      'Fiable ! Le document vient d’une source connue (l’école) et l’aperçu du lien pointe bien sur le domaine officiel académique (.ac-lyon.fr).',
  },
  {
    id: 'qr-flyer',
    place: 'Affiche collée sur un poteau dans la rue',
    description:
      '« SCANNE VITE ! 10 000 ROBUX GRATUITS AUJOURD’HUI SEULEMENT ! »',
    hiddenUrl: 'http://r0blox-bonus-gratuit.top/connexion',
    safe: false,
    reason:
      'Piège garanti ! Promesse trop belle, lien en HTTP sans cadenas et nom de site truqué avec un zéro (« r0blox »).',
  },
  {
    id: 'qr-boardgame',
    place: 'Livret neuf dans une boîte de jeu de société',
    description:
      'Le livret de règles propose un QR code pour regarder la vidéo officielle qui explique comment jouer.',
    hiddenUrl: 'https://www.editeur-jeux-famille.fr/regles-video',
    safe: true,
    reason:
      'Sûr ! Le QR code est imprimé d’origine dans la boîte fermée et l’adresse vérifiée correspond bien à l’éditeur en HTTPS.',
  },
];

const QR_COLORS = [
  { id: 'dark', label: 'Encre forêt', hex: '#132620' },
  { id: 'emerald', label: 'Émeraude', hex: '#168061' },
  { id: 'navy', label: 'Bleu nuit', hex: '#1E3A8A' },
];

export function QrCodeLab({ isCompleted, onComplete }: QrCodeLabProps) {
  const [subTab, setSubTab] = useState<'quiz' | 'creator'>('quiz');
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [previewedIds, setPreviewedIds] = useState<string[]>([]);

  const [secretText, setSecretText] = useState(
    'Indice 1 : Regarde sous le coussin bleu du canapé !'
  );
  const [qrColor, setQrColor] = useState(QR_COLORS[0].hex);
  const [qrError, setQrError] = useState<string | null>(null);
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const correctCount = QR_SCENARIOS.filter((s) => answers[s.id] === s.safe).length;

  useEffect(() => {
    if (subTab !== 'creator') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const payload = secretText.trim() || 'CyberAventure Junior';
    QRCode.toCanvas(
      canvas,
      payload,
      {
        width: 220,
        margin: 2,
        color: {
          dark: qrColor,
          light: '#FFFFFF',
        },
      },
      (err) => {
        setQrError(err ? 'Texte trop long pour un QR code simple.' : null);
      }
    );
  }, [secretText, qrColor, subTab]);

  const handleAnswer = (scenario: QrScenario, choiceSafe: boolean) => {
    const next = { ...answers, [scenario.id]: choiceSafe };
    setAnswers(next);
    const nextCorrect = QR_SCENARIOS.filter((s) => next[s.id] === s.safe).length;
    if (nextCorrect >= 3 && !isCompleted) {
      onComplete();
    }
  };

  const handleDownloadQr = async () => {
    const payload = secretText.trim() || 'CyberAventure Junior';
    try {
      const dataUrl = await QRCode.toDataURL(payload, {
        width: 480,
        margin: 2,
        color: {
          dark: qrColor,
          light: '#FFFFFF',
        },
      });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'mon-qrcode-secret.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadedNotice(true);
      window.setTimeout(() => setDownloadedNotice(false), 2500);
    } catch {
      setQrError('Impossible de télécharger le QR code pour le moment.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 16 · Chasse aux QR Codes &amp; Générateur réel
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Un QR code n’est qu’un lien caché dans des carrés
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Apprends à inspecter l’adresse cachée avant d’ouvrir un QR code (réussis au moins{' '}
            <strong>3 cas sur 4</strong>), puis fabrique ton propre vrai QR code pour une chasse au
            trésor à la maison !
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'quiz'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            1. Scanner ou éviter ? ({correctCount}/4)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('creator')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'creator'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            2. Créer mon QR Code
          </button>
        </div>
      </div>

      {subTab === 'quiz' ? (
        <div className="space-y-3.5">
          {QR_SCENARIOS.map((item, idx) => {
            const picked = answers[item.id];
            const hasAnswered = picked !== undefined;
            const isCorrect = picked === item.safe;
            const isPreviewed = previewedIds.includes(item.id);

            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#168061]">
                      Cas 0{idx + 1} · {item.place}
                    </p>
                    <p className="mt-1 text-sm text-[#132620] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewedIds((prev) =>
                        prev.includes(item.id) ? prev : [...prev, item.id]
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isPreviewed ? 'Lien inspecté' : 'Voir le lien caché'}</span>
                  </button>
                </div>

                {isPreviewed && (
                  <div className="px-3 py-2 rounded-lg bg-white border border-[#DCE8E2] text-xs font-mono text-[#132620] break-all">
                    Aperçu appareil photo : <strong>{item.hiddenUrl}</strong>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAnswer(item, true)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      picked === true
                        ? 'bg-[#168061] border-[#168061] text-white'
                        : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#E6F4EE]'
                    }`}
                  >
                    Scanner (fiable)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnswer(item, false)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      picked === false
                        ? 'bg-[#B42318] border-[#B42318] text-white'
                        : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#FEF3F2]'
                    }`}
                  >
                    Éviter (piège)
                  </button>
                </div>

                {hasAnswered && (
                  <div
                    className={`p-3 rounded-lg border text-xs leading-relaxed flex items-start gap-2 ${
                      isCorrect
                        ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                        : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
                    }`}
                    role="status"
                  >
                    {isCorrect ? (
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span>
                      <strong>{isCorrect ? 'Bien joué ! ' : 'Pas tout à fait : '}</strong>
                      {item.reason}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 space-y-4">
            <div>
              <label
                htmlFor="qr-secret-input"
                className="block text-xs font-semibold text-[#132620] mb-1.5"
              >
                Écris un message secret ou un indice de chasse au trésor :
              </label>
              <textarea
                id="qr-secret-input"
                rows={3}
                maxLength={140}
                value={secretText}
                onChange={(e) => setSecretText(e.target.value)}
                placeholder="Ex. Bravo ! Le trésor est derrière le livre rouge."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
              />
              <p className="mt-1 text-[11px] text-[#5A6E66]">
                100 % local : aucun texte n’est envoyé sur Internet. Scanne-le directement à l’écran
                avec l’appareil photo du téléphone d’un parent !
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#132620]">Couleur des carrés :</p>
              <div className="flex flex-wrap items-center gap-2">
                {QR_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setQrColor(color.hex)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      qrColor === color.hex
                        ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45]'
                        : 'bg-white border-[#DCE8E2] text-[#5A6E66] hover:text-[#132620]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-xs shrink-0"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    <span>{color.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Télécharger le QR Code (.png)</span>
              </button>
              {downloadedNotice && (
                <span className="text-xs font-semibold text-[#168061]" role="status">
                  Image PNG enregistrée !
                </span>
              )}
            </div>
            {qrError && <p className="text-xs font-semibold text-[#B42318]">{qrError}</p>}
          </div>

          <div className="md:col-span-5 rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 flex flex-col items-center justify-center text-center gap-3">
            <div className="p-3 bg-white rounded-xl border border-[#E2ECE7]">
              <canvas ref={canvasRef} aria-label="Aperçu du QR code généré" />
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#132620]">
              <QrCode className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
              <span>Vrai QR Code scannable</span>
            </div>
            <p className="text-[11px] text-[#5A6E66] leading-relaxed">
              Imprime-le ou cache-le dans la maison pour créer une chasse au trésor en famille.
            </p>
          </div>
        </div>
      )}

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-xs font-semibold text-[#0F5C45] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Tu sais inspecter un QR code avant de cliquer — et en fabriquer de vrais !
          </span>
        </div>
      )}
    </div>
  );
}
