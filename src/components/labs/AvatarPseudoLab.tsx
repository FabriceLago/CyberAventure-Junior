import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
} from 'lucide-react';

interface AvatarPseudoLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

const PSEUDO_PREFIXES = [
  'Comete',
  'Pixel',
  'Astro',
  'Turbo',
  'Galaxie',
  'Laser',
  'Nuage',
  'Cyber',
  'Fusée',
  'Tornade',
];

const PSEUDO_ANIMALS = [
  'Renard',
  'Tortue',
  'Panda',
  'Hibou',
  'Dauphin',
  'Lutin',
  'Dragon',
  'Koala',
  'Castor',
  'Faucon',
];

const CITIES_TO_AVOID = [
  'paris',
  'lyon',
  'marseille',
  'toulouse',
  'nice',
  'nantes',
  'strasbourg',
  'bordeaux',
  'lille',
  'rennes',
  'bruxelles',
  'geneve',
  'montreal',
];

const BG_THEMES = [
  { id: 'mint', label: 'Menthe', hex: '#D6EFE3' },
  { id: 'sky', label: 'Ciel', hex: '#DBEAFE' },
  { id: 'sun', label: 'Solaire', hex: '#FEF3C7' },
  { id: 'lavender', label: 'Lavande', hex: '#EDE9FE' },
];

const HERO_COLORS = [
  { id: 'emerald', label: 'Émeraude', hex: '#168061' },
  { id: 'cobalt', label: 'Cobalt', hex: '#1D4ED8' },
  { id: 'coral', label: 'Corail', hex: '#C2410C' },
  { id: 'forest', label: 'Forêt', hex: '#132620' },
];

type AccessoryType = 'visor' | 'antenna' | 'glasses' | 'headphones';

const ACCESSORIES: { id: AccessoryType; label: string }[] = [
  { id: 'visor', label: 'Visière Cyber' },
  { id: 'antenna', label: 'Antenne Étoile' },
  { id: 'glasses', label: 'Lunettes Détective' },
  { id: 'headphones', label: 'Casque Audio' },
];

function buildRandomPseudo(): string {
  const pre = PSEUDO_PREFIXES[Math.floor(Math.random() * PSEUDO_PREFIXES.length)];
  const ani = PSEUDO_ANIMALS[Math.floor(Math.random() * PSEUDO_ANIMALS.length)];
  const num = Math.floor(11 + Math.random() * 88);
  return `${pre}${ani}${num}`;
}

function inspectPseudoPrivacy(raw: string): { ok: boolean; warnings: string[] } {
  const value = raw.trim();
  const warnings: string[] = [];

  if (value.length < 6) {
    warnings.push('Vise au moins 6 caractères pour un pseudo original.');
  }
  if (/(19[89]\d|20[012]\d)/.test(value)) {
    warnings.push('Attention : on dirait une année de naissance (ex. 2017) ! Retire-la.');
  }
  if (/\d{6,}/.test(value)) {
    warnings.push('Évite les longues suites de chiffres qui ressemblent à un numéro de téléphone.');
  }
  const lower = value.toLowerCase();
  if (CITIES_TO_AVOID.some((city) => lower.includes(city))) {
    warnings.push('Ne mets jamais le nom de ta ville dans un pseudo de jeu !');
  }
  if (value.includes('@') || lower.includes('rue') || lower.includes('ecole')) {
    warnings.push('Retire tout indice sur ton adresse, ton e-mail ou ton école.');
  }

  return { ok: warnings.length === 0 && value.length >= 6, warnings };
}

export function AvatarPseudoLab({ isCompleted, onComplete }: AvatarPseudoLabProps) {
  const [pseudo, setPseudo] = useState('CometeTortue42');
  const [bgHex, setBgHex] = useState(BG_THEMES[0].hex);
  const [heroHex, setHeroHex] = useState(HERO_COLORS[0].hex);
  const [accessory, setAccessory] = useState<AccessoryType>('visor');
  const [downloaded, setDownloaded] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const privacy = inspectPseudoPrivacy(pseudo);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background rounded square
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric grid dots
    ctx.fillStyle = 'rgba(19, 38, 32, 0.07)';
    for (let x = 20; x < w; x += 28) {
      for (let y = 20; y < h; y += 28) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Shoulders
    ctx.fillStyle = heroHex;
    ctx.beginPath();
    ctx.roundRect(52, 168, 136, 72, 32);
    ctx.fill();

    // Shield emblem on chest
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(120, 184);
    ctx.lineTo(136, 191);
    ctx.lineTo(132, 211);
    ctx.lineTo(120, 220);
    ctx.lineTo(108, 211);
    ctx.lineTo(104, 191);
    ctx.closePath();
    ctx.fill();

    // Headphones (behind/around head)
    if (accessory === 'headphones') {
      ctx.strokeStyle = '#132620';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(120, 112, 62, Math.PI, 0);
      ctx.stroke();

      ctx.fillStyle = '#132620';
      ctx.beginPath();
      ctx.roundRect(48, 96, 18, 42, 8);
      ctx.roundRect(174, 96, 18, 42, 8);
      ctx.fill();
    }

    // Antenna
    if (accessory === 'antenna') {
      ctx.strokeStyle = '#132620';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(120, 62);
      ctx.lineTo(120, 34);
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(120, 28, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Robot / Explorer Head
    ctx.fillStyle = heroHex;
    ctx.beginPath();
    ctx.roundRect(62, 62, 116, 100, 28);
    ctx.fill();

    // Face screen
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(76, 80, 88, 62, 16);
    ctx.fill();

    // Eyes / Visor / Glasses
    if (accessory === 'visor') {
      ctx.fillStyle = '#132620';
      ctx.beginPath();
      ctx.roundRect(84, 92, 72, 24, 10);
      ctx.fill();
      ctx.fillStyle = '#6EE7B7';
      ctx.beginPath();
      ctx.arc(104, 104, 5, 0, Math.PI * 2);
      ctx.arc(136, 104, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#132620';
      ctx.beginPath();
      ctx.arc(102, 104, 6, 0, Math.PI * 2);
      ctx.arc(138, 104, 6, 0, Math.PI * 2);
      ctx.fill();

      if (accessory === 'glasses') {
        ctx.strokeStyle = '#132620';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(86, 92, 30, 24, 6);
        ctx.roundRect(124, 92, 30, 24, 6);
        ctx.moveTo(116, 104);
        ctx.lineTo(124, 104);
        ctx.stroke();
      }
    }

    // Friendly smile
    ctx.strokeStyle = '#132620';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(120, 120, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }, [bgHex, heroHex, accessory]);

  const handleDownloadAvatar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    const safeFile = (pseudo.trim() || 'cyber-avatar').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `avatar-${safeFile}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    if (privacy.ok && !isCompleted) {
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#168061]">
          Mission 19 · Identité Anonyme (Scratch, CodeCombat, Roblox)
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#132620]">
          Fabrique ton Pseudo &amp; Avatar Invincible
        </h2>
        <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
          Sur Internet, on ne met jamais son vrai prénom, sa date de naissance ni sa vraie photo en
          avatar ! Invente un pseudo anonyme vérifié et télécharge ton propre avatar illustré en PNG.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="md:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="pseudo-builder-input" className="text-xs font-semibold text-[#132620]">
                1. Choisis ou invente ton pseudo anonyme :
              </label>
              <button
                type="button"
                onClick={() => setPseudo(buildRandomPseudo())}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168061] hover:text-[#0F5C45] cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Idée au hasard</span>
              </button>
            </div>
            <input
              id="pseudo-builder-input"
              type="text"
              maxLength={24}
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
            />

            <div
              className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
                privacy.ok
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
              }`}
              role="status"
            >
              {privacy.ok ? (
                <>
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Pseudo validé ! Aucune donnée personnelle détectée (ni année de naissance, ni
                    ville, ni téléphone).
                  </span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <ul className="space-y-1">
                    {privacy.warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* Avatar Customization */}
          <div className="space-y-3 pt-2 border-t border-[#EDF3EF]">
            <p className="text-xs font-semibold text-[#132620]">
              2. Personnalise ton avatar (remplace une vraie photo) :
            </p>

            <div className="space-y-1.5">
              <span className="text-[11px] text-[#5A6E66]">Couleur de fond</span>
              <div className="flex flex-wrap gap-2">
                {BG_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setBgHex(t.hex)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      bgHex === t.hex
                        ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45]'
                        : 'bg-white border-[#DCE8E2] text-[#5A6E66]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-xs border border-black/10"
                      style={{ backgroundColor: t.hex }}
                      aria-hidden="true"
                    />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] text-[#5A6E66]">Couleur du héros</span>
              <div className="flex flex-wrap gap-2">
                {HERO_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setHeroHex(c.hex)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      heroHex === c.hex
                        ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45]'
                        : 'bg-white border-[#DCE8E2] text-[#5A6E66]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-xs"
                      style={{ backgroundColor: c.hex }}
                      aria-hidden="true"
                    />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] text-[#5A6E66]">Accessoire cyber</span>
              <div className="flex flex-wrap gap-2">
                {ACCESSORIES.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setAccessory(acc.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      accessory === acc.id
                        ? 'bg-[#168061] border-[#168061] text-white'
                        : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#F3F7F5]'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Live Avatar Preview & Download */}
        <div className="md:col-span-5 rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 flex flex-col items-center text-center gap-4">
          <canvas
            ref={canvasRef}
            width={240}
            height={240}
            className="w-48 h-48 rounded-2xl border border-[#DCE8E2] bg-white"
            aria-label="Aperçu de ton avatar anonyme"
          />
          <div>
            <p className="font-mono text-sm font-bold text-[#132620]">{pseudo || 'Pseudo'}</p>
            <p className="text-[11px] text-[#5A6E66] mt-0.5">
              Image PNG 240×240 · Zéro donnée EXIF
            </p>
          </div>
          <button
            type="button"
            disabled={!privacy.ok}
            onClick={handleDownloadAvatar}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Télécharger mon Avatar (.png)</span>
          </button>
          {downloaded && (
            <p className="text-xs font-semibold text-[#168061]" role="status">
              Avatar enregistré sur cet appareil !
            </p>
          )}
        </div>
      </div>

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-xs font-semibold text-[#0F5C45] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Tu es prêt à jouer sur Scratch, CodeCombat ou Roblox sans exposer ton
            visage ni ton identité.
          </span>
        </div>
      )}
    </div>
  );
}
