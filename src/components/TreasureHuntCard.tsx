import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Printer,
  Compass,
  KeyRound,
  Scissors,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { playVictoryChime } from '../utils/kidAudio';

interface TreasureHuntCardProps {
  explorerName?: string;
  soundEnabled: boolean;
}

interface HuntClue {
  step: number;
  code: string;
  defaultSpot: string;
  riddle: string;
  answerHint: string;
  vaultPiece: string;
}

interface HuntScenario {
  id: string;
  title: string;
  story: string;
  finalReward: string;
  clues: HuntClue[];
}

const HUNT_SCENARIOS: HuntScenario[] = [
  {
    id: 'wifi-mystery',
    title: 'Le Mystère du Wi-Fi Disparu',
    story: 'Un petit lutin farceur a coupé le Wi-Fi de la maison et caché 5 cartes d’indices dans les pièces !',
    finalReward: 'Code final reconstitué : CYBER-2026 — Le Wi-Fi familial est sauvé !',
    clues: [
      {
        step: 1,
        code: 'LUNE',
        defaultSpot: 'Sous un coussin du salon',
        riddle: 'Pour entrer sur le Wi-Fi de la maison, vaut-il mieux un mot court « 1234 » ou une longue phrase secrète ?',
        answerHint: 'Réponse : une longue phrase secrète !',
        vaultPiece: 'C',
      },
      {
        step: 2,
        code: 'CLEF',
        defaultSpot: 'Près du réfrigérateur',
        riddle: 'Un message dit « Clique vite, tu as gagné 10 000 pièces ! ». Que fais-tu avant tout ?',
        answerHint: 'Réponse : je ne clique pas et je demande à un parent.',
        vaultPiece: 'Y',
      },
      {
        step: 3,
        code: 'CADN',
        defaultSpot: 'Dans une chaussure de l’entrée',
        riddle: 'Quel petit symbole à côté de https:// montre que la connexion est chiffrée ?',
        answerHint: 'Réponse : le cadenas fermé !',
        vaultPiece: 'B',
      },
      {
        step: 4,
        code: 'MOTO',
        defaultSpot: 'À côté des livres ou bandes dessinées',
        riddle: 'Quand on choisit un pseudo de jeu, cite une information personnelle qu’on ne met JAMAIS dedans.',
        answerHint: 'Réponse : prénom, âge, école ou ville.',
        vaultPiece: 'E',
      },
      {
        step: 5,
        code: 'ORCA',
        defaultSpot: 'Sous l’oreiller de la chambre',
        riddle: 'Quel code à 6 chiffres qui change toutes les 30 secondes protège encore mieux un compte ?',
        answerHint: 'Réponse : la double authentification (2FA) !',
        vaultPiece: 'R',
      },
    ],
  },
  {
    id: 'robot-vault',
    title: 'Le Coffre du Robot Pirate',
    story: 'Le robot de l’atelier a verrouillé son coffre à goûter avec 5 codes secrets disséminés dans la maison !',
    finalReward: 'Coffre ouvert ! Mot de passe maître : S-A-F-E-9 — Bravo l’équipe !',
    clues: [
      {
        step: 1,
        code: 'NUAG',
        defaultSpot: 'Derrière la télécommande du salon',
        riddle: 'Si un virus bloque les fichiers d’un ordinateur, grâce à quoi peut-on tout récupérer gratuitement ?',
        answerHint: 'Réponse : une sauvegarde sur clé USB débranchée !',
        vaultPiece: 'S',
      },
      {
        step: 2,
        code: 'TIGE',
        defaultSpot: 'Près de la boîte à céréales',
        riddle: 'Une appli de lampe torche demande l’accès à tes contacts et au micro : tu dis Oui ou Non ?',
        answerHint: 'Réponse : Non !',
        vaultPiece: 'A',
      },
      {
        step: 3,
        code: 'BOIS',
        defaultSpot: 'Sous une chaise de la cuisine',
        riddle: 'Dans l’adresse https://roblox.com.cadeau.xyz/jeu, quel est le vrai nom du site ?',
        answerHint: 'Réponse : cadeau.xyz (piège !).',
        vaultPiece: 'F',
      },
      {
        step: 4,
        code: 'VENT',
        defaultSpot: 'Sur la poignée de la salle de bain',
        riddle: 'Que contiennent parfois les photos prises au téléphone sans qu’on le voie ?',
        answerHint: 'Réponse : la position GPS et l’heure (métadonnées EXIF).',
        vaultPiece: 'E',
      },
      {
        step: 5,
        code: 'LION',
        defaultSpot: 'Dans le cartable ou près du bureau',
        riddle: 'En code César +1, que devient le mot « AMI » ?',
        answerHint: 'Réponse : BNJ !',
        vaultPiece: '9',
      },
    ],
  },
];

export function TreasureHuntCard({ explorerName, soundEnabled }: TreasureHuntCardProps) {
  const childLabel = explorerName?.trim() || 'Cyber-Explorateur';
  const [scenarioId, setScenarioId] = useState(HUNT_SCENARIOS[0].id);
  const [mode, setMode] = useState<'prepare' | 'play'>('prepare');

  const scenario = HUNT_SCENARIOS.find((s) => s.id === scenarioId) ?? HUNT_SCENARIOS[0];
  const [spots, setSpots] = useState<string[]>(scenario.clues.map((c) => c.defaultSpot));
  const [qrUrls, setQrUrls] = useState<Record<string, string>>({});

  // Play mode state
  const [codeInput, setCodeInput] = useState('');
  const [unlockedSteps, setUnlockedSteps] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setSpots(scenario.clues.map((c) => c.defaultSpot));
    setUnlockedSteps([]);
    setFeedback(null);
    setCodeInput('');
  }, [scenarioId]);

  useEffect(() => {
    let active = true;
    Promise.all(
      scenario.clues.map(async (c) => {
        const dataUrl = await QRCode.toDataURL(
          `CYBERAVENTURE-INDICE-${c.step} | CODE: ${c.code}`,
          { width: 120, margin: 1, color: { dark: '#132620', light: '#FFFFFF' } }
        );
        return [c.code, dataUrl] as const;
      })
    )
      .then((entries) => {
        if (active) setQrUrls(Object.fromEntries(entries));
      })
      .catch(() => {
        // Ignore QR generation error
      });
    return () => {
      active = false;
    };
  }, [scenario]);

  const handlePrintCards = () => {
    document.body.classList.add('printing-treasure-hunt');
    const cleanup = () => {
      document.body.classList.remove('printing-treasure-hunt');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    window.setTimeout(cleanup, 1500);
  };

  const handleValidateCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) return;

    const matched = scenario.clues.find(
      (c) => cleaned === c.code || cleaned.endsWith(c.code)
    );
    if (!matched) {
      setFeedback({
        ok: false,
        text: `Code « ${cleaned} » inconnu. Vérifie les 4 lettres imprimées sur la carte trouvée !`,
      });
      return;
    }

    if (unlockedSteps.includes(matched.step)) {
      setFeedback({
        ok: true,
        text: `La carte n°${matched.step} (${matched.code}) est déjà validée ! Cherche une autre cachette.`,
      });
      setCodeInput('');
      return;
    }

    const next = [...unlockedSteps, matched.step].sort((a, b) => a - b);
    setUnlockedSteps(next);
    setCodeInput('');
    playVictoryChime(soundEnabled);
    setFeedback({
      ok: true,
      text: `Bravo ! Carte n°${matched.step} trouvée → Lettre du coffre débloquée : « ${matched.vaultPiece} ». (${matched.answerHint})`,
    });
  };

  const allFound = unlockedSteps.length === scenario.clues.length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6 no-print">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#168061]">
              Jeu hybride dans la maison · 5 cartes QR à imprimer et cacher
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#132620]">
              Chasse au Trésor Cyber à la maison
            </h2>
            <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
              Le parent imprime les 5 cartes et les cache dans les pièces. L’enfant part à la
              chasse sans écran, puis tape les 5 codes courts (4 lettres) pour ouvrir le coffre !
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setMode('prepare')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'prepare'
                  ? 'bg-white text-[#132620] shadow-xs'
                  : 'text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              1. Préparer &amp; Imprimer
            </button>
            <button
              type="button"
              onClick={() => setMode('play')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'play'
                  ? 'bg-white text-[#132620] shadow-xs'
                  : 'text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              2. Valider les codes ({unlockedSteps.length}/5)
            </button>
          </div>
        </div>

        {/* Scenario Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#F3F7F5] rounded-lg">
            {HUNT_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioId(sc.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  scenarioId === sc.id
                    ? 'bg-white text-[#132620] shadow-xs'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                {sc.title}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handlePrintCards}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Imprimer les 5 cartes A4</span>
          </button>
        </div>

        {mode === 'prepare' ? (
          <div className="space-y-4">
            <p className="text-xs text-[#5A6E66]">
              Personnalisez les 5 cachettes (aide-mémoire pour le parent uniquement — elles ne sont
              pas écrites sur les cartes à trouver) :
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {scenario.clues.map((clue, i) => (
                <div
                  key={clue.code}
                  className="p-3.5 rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#132620]">Carte 0{clue.step}</span>
                    <span className="font-mono font-bold text-[#168061]">{clue.code}</span>
                  </div>
                  <input
                    type="text"
                    maxLength={44}
                    value={spots[i] ?? ''}
                    onChange={(e) => {
                      const next = [...spots];
                      next[i] = e.target.value;
                      setSpots(next);
                    }}
                    aria-label={`Cachette de la carte ${clue.step}`}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                  />
                  <p className="text-[11px] text-[#5A6E66] leading-snug">{clue.riddle}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <p className="text-sm text-[#2A3E36]">{scenario.story}</p>

            {/* Vault Progress */}
            <div className="grid grid-cols-5 gap-2.5">
              {scenario.clues.map((clue) => {
                const found = unlockedSteps.includes(clue.step);
                return (
                  <div
                    key={clue.step}
                    className={`p-3.5 rounded-xl border text-center space-y-1 ${
                      found
                        ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45]'
                        : 'bg-[#F7FAF8] border-[#DCE8E2] text-[#5A6E66]'
                    }`}
                  >
                    <p className="text-[11px] font-semibold">Carte 0{clue.step}</p>
                    <p className="font-mono text-2xl font-bold tabular-nums">
                      {found ? clue.vaultPiece : '?'}
                    </p>
                    <p className="text-[11px]">{found ? clue.code : 'Cachée'}</p>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleValidateCode} className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <KeyRound
                  className="w-4 h-4 text-[#168061] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  maxLength={12}
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder="Entre le code à 4 lettres trouvé (ex. LUNE)"
                  aria-label="Code court trouvé sur la carte"
                  className="w-full pl-10 pr-3.5 py-2.5 font-mono text-sm uppercase rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Valider cette carte</span>
              </button>
              {unlockedSteps.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setUnlockedSteps([]);
                    setFeedback(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#5A6E66] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Zéro</span>
                </button>
              )}
            </form>

            {feedback && (
              <div
                role="status"
                className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
                  feedback.ok
                    ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                    : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
                }`}
              >
                <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{feedback.text}</span>
              </div>
            )}

            {allFound && (
              <div className="p-4 rounded-xl bg-[#168061] text-white flex items-center gap-3">
                <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold">
                    Félicitations {childLabel} ! Chasse au trésor réussie !
                  </p>
                  <p className="text-xs text-[#E6F4EE] mt-0.5">{scenario.finalReward}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Printable A4 Treasure Hunt Cut-out Sheet */}
      <div className="print-treasure-hunt hidden print:block bg-white p-6 space-y-5">
        <div className="flex items-start justify-between border-b-2 border-[#168061] pb-3">
          <div>
            <p className="text-xs font-bold text-[#168061]">
              CyberAventure Junior · Planche Chasse au Trésor A4
            </p>
            <h2 className="text-xl font-bold text-[#132620]">{scenario.title}</h2>
            <p className="text-xs text-[#5A6E66]">
              Explorateur : {childLabel} · Découpez les 5 cartes le long des pointillés
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6E66]">
            <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
            <span>5 cartes à cacher</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {scenario.clues.map((clue) => (
            <div
              key={clue.code}
              className="border-2 border-dashed border-[#168061] rounded-xl p-4 flex items-center gap-4 break-inside-avoid"
            >
              {qrUrls[clue.code] && (
                <img
                  src={qrUrls[clue.code]}
                  alt={`QR Code indice ${clue.step}`}
                  className="w-24 h-24 shrink-0 border border-[#E2ECE7] rounded-lg"
                />
              )}
              <div className="space-y-1.5 min-w-0">
                <p className="text-xs font-bold text-[#168061]">
                  CARTE INDICE 0{clue.step} · CODE :{' '}
                  <span className="font-mono text-sm text-[#132620]">{clue.code}</span>
                </p>
                <p className="text-xs text-[#132620] leading-snug">{clue.riddle}</p>
                <p className="text-[10px] text-[#5A6E66]">
                  Réponds à voix haute puis entre le code {clue.code} dans l’application !
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Parent Cheat Sheet Footer */}
        <div className="border-t border-[#DCE8E2] pt-3 text-[11px] text-[#5A6E66]">
          <p className="font-bold text-[#132620] mb-1">
            Aide-mémoire parent (à garder en poche avant de cacher) :
          </p>
          <div className="grid grid-cols-2 gap-1">
            {scenario.clues.map((c, idx) => (
              <p key={c.code}>
                0{c.step} ({c.code}) : {spots[idx] || c.defaultSpot}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
