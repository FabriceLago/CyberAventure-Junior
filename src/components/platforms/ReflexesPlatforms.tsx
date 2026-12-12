import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Compass,
  Heart,
  HeartHandshake,
  KeyRound,
  Mountain,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface PlatformPlayProps {
  onComplete: () => void;
  isCompleted: boolean;
}

/* ============================================================================
   1. INTERLAND — ARCHIPEL INTERACTIF & 4 MINI-JEUX EN TEMPS RÉEL
   ============================================================================ */

type KingdomId = 'tresors' | 'riviere' | 'montagne' | 'bienveillance';

interface KingdomDef {
  id: KingdomId;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  color: string;
  icon: typeof KeyRound;
}

const ISLANDS: KingdomDef[] = [
  {
    id: 'tresors',
    title: 'Tour aux Trésors',
    subtitle: 'Bouclier entropie',
    x: 16,
    y: 52,
    color: '#168061',
    icon: KeyRound,
  },
  {
    id: 'riviere',
    title: 'Rivière Réalité',
    subtitle: 'Radeau anti-pièges',
    x: 40,
    y: 30,
    color: '#0284C7',
    icon: Compass,
  },
  {
    id: 'montagne',
    title: 'Montagne Prudence',
    subtitle: 'Catapulte privée',
    x: 64,
    y: 56,
    color: '#D97706',
    icon: Mountain,
  },
  {
    id: 'bienveillance',
    title: 'Royaume Bienveillance',
    subtitle: 'Bouclier respect',
    x: 86,
    y: 32,
    color: '#7C3AED',
    icon: HeartHandshake,
  },
];

function computePasswordEntropy(pwd: string): {
  bits: number;
  crackTime: string;
  shieldPct: number;
  weakReason: string | null;
} {
  if (!pwd) return { bits: 0, crackTime: 'Instantané', shieldPct: 0, weakReason: 'Vide' };
  const lower = pwd.toLowerCase();
  if (/^(1234|azerty|qwerty|password|motdepasse|soleil|dragon)$/.test(lower)) {
    return {
      bits: 10,
      crackTime: 'Moins de 1 seconde',
      shieldPct: 12,
      weakReason: 'Mot ultra-connu des pirates !',
    };
  }
  let pool = 0;
  if (/[a-z]/.test(pwd)) pool += 26;
  if (/[A-Z]/.test(pwd)) pool += 26;
  if (/[0-9]/.test(pwd)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pwd)) pool += 32;
  const bits = Math.round(pwd.length * Math.log2(Math.max(pool, 1)));
  const shieldPct = Math.min(100, Math.round((bits / 68) * 100));
  let crackTime = 'Quelques secondes';
  if (bits >= 72) crackTime = 'Des milliers d’années';
  else if (bits >= 56) crackTime = 'Plusieurs siècles';
  else if (bits >= 44) crackTime = 'Plusieurs mois';
  else if (bits >= 32) crackTime = 'Quelques heures';
  return {
    bits,
    crackTime,
    shieldPct,
    weakReason: pwd.length < 10 ? 'Ajoute encore quelques caractères (10+ conseillés).' : null,
  };
}

const RIVER_RAPIDS = [
  {
    sender: 'concours-robux@cadeau-express.xyz',
    subject: 'URGENT : Clique vite pour 99 999 Robux gratuits !',
    preview: 'Entre ton mot de passe avant 2 minutes ou ton compte sera supprimé.',
    isTrap: true,
    reason: 'Domaine inconnu + urgence + demande de mot de passe = phishing classique.',
  },
  {
    sender: 'bibliotheque@ville-ecole.fr',
    subject: 'Rappel : club lecture mercredi à 14h',
    preview: 'Bonjour, n’oublie pas d’apporter ton livre préféré (aucun lien ni mot de passe demandé).',
    isTrap: false,
    reason: 'Expéditeur normal, aucune demande secrète ni pression suspecte.',
  },
  {
    sender: 'admin-officiel-007@gmail-support.ru',
    subject: 'Vérification obligatoire de ton compte de jeu',
    preview: 'Envoie-moi ton code reçu par SMS pour débloquer ton personnage.',
    isTrap: true,
    reason: 'Un vrai administrateur ne demande jamais ton code SMS ni ton mot de passe !',
  },
];

const MOUNTAIN_PACKETS = [
  {
    title: 'Photo de ton dessin de fusée signé « AstroRenard »',
    target: 'friends' as const,
    note: 'Sans prénom ni adresse, partageable avec accord d’un parent.',
  },
  {
    title: 'Ton adresse postale + l’heure où tes parents rentrent',
    target: 'vault' as const,
    note: 'Information physique sensible : toujours dans le coffre privé !',
  },
  {
    title: 'Un tutoriel Scratch que tu as inventé (pseudo uniquement)',
    target: 'public' as const,
    note: 'Création anonyme positive : peut aider d’autres jeunes créateurs !',
  },
];

const KINDNESS_BUBBLES = [
  {
    text: '« T’es trop nul, arrête de jouer ! »',
    kind: 'mean' as const,
    actionLabel: 'Bloquer & encourager l’ami',
  },
  {
    text: '« Bien joué pour ta construction, super idée ! »',
    kind: 'nice' as const,
    actionLabel: 'Envoyer un cœur',
  },
  {
    text: '« Donne ton adresse si t’es pas un lâche »',
    kind: 'mean' as const,
    actionLabel: 'Signaler & prévenir un parent',
  },
];

export function InterlandPlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const [activeIsland, setActiveIsland] = useState<KingdomId>('tresors');
  const [cleared, setCleared] = useState<KingdomId[]>([]);

  // Kingdom 1: Live entropy shield defense
  const [pwdInput, setPwdInput] = useState('Tortue');
  const [pirateWave, setPirateWave] = useState<'idle' | 'repelled' | 'breached'>('idle');
  const entropy = computePasswordEntropy(pwdInput);

  // Kingdom 2: Raft on River
  const [raftStep, setRaftStep] = useState(0);
  const [riverLog, setRiverLog] = useState<string | null>(null);

  // Kingdom 3: Catapult target
  const [packetIdx, setPacketIdx] = useState(0);
  const [lastDrop, setLastDrop] = useState<{ ok: boolean; text: string } | null>(null);

  // Kingdom 4: Kindness shield
  const [bubbleIdx, setBubbleIdx] = useState(0);
  const [kindScore, setKindScore] = useState(0);
  const [kindMsg, setKindMsg] = useState<string | null>(null);

  const markCleared = (id: KingdomId) => {
    setCleared((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (next.length >= 2) onComplete();
      return next;
    });
  };

  const activeDef = ISLANDS.find((i) => i.id === activeIsland) ?? ISLANDS[0];

  const handleTestPirateAttack = () => {
    if (entropy.bits >= 56 && pwdInput.length >= 10) {
      setPirateWave('repelled');
      markCleared('tresors');
    } else {
      setPirateWave('breached');
    }
  };

  return (
    <div className="space-y-5">
      {/* Interactive SVG Archipelago Map with animated moving Internaut */}
      <div className="rounded-xl border border-[#DCE8E2] bg-gradient-to-b from-[#E6F4EE] via-[#EFF8F4] to-[#E1F1F7] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#132620]">
            Carte interactive de l’Archipel Interland
          </span>
          <span className="font-mono font-semibold text-[#168061] tabular-nums">
            {cleared.length}/4 îles libérées {isCompleted ? '· Validé' : '(2 îles requises)'}
          </span>
        </div>

        <div className="relative h-40 w-full rounded-xl bg-white/70 border border-[#D3E6DD] overflow-hidden">
          {/* Connecting bridges SVG */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M 16 52 Q 28 34 40 30 T 64 56 T 86 32"
              fill="none"
              stroke="#9FC7B7"
              strokeWidth="1.2"
              strokeDasharray="2.5 2.5"
            />
          </svg>

          {/* Animated Internaut indicator */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#132620] border-2 border-[#7DE0B8] pointer-events-none transition-all duration-300 z-10"
            style={{ left: `${activeDef.x}%`, top: `${activeDef.y - 16}%` }}
            aria-hidden="true"
          />

          {/* 4 Interactive Floating Islands */}
          {ISLANDS.map((isl) => {
            const Icon = isl.icon;
            const selected = activeIsland === isl.id;
            const done = cleared.includes(isl.id);
            return (
              <button
                key={isl.id}
                type="button"
                onClick={() => setActiveIsland(isl.id)}
                style={{ left: `${isl.x}%`, top: `${isl.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-xl border text-left transition-transform duration-200 cursor-pointer ${
                  selected
                    ? 'bg-white border-[#168061] scale-105 shadow-sm z-20'
                    : 'bg-white/90 border-[#DCE8E2] hover:scale-105 z-10'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: isl.color }} aria-hidden="true" />
                  <span className="text-[11px] font-bold text-[#132620] whitespace-nowrap">
                    {isl.title}
                  </span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#168061] shrink-0" />}
                </div>
                <p className="text-[10px] text-[#5A6E66] whitespace-nowrap">{isl.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Island Real-Time Mini-Game */}
      <div className="rounded-xl border border-[#DCE8E2] bg-[#F8FBFA] p-5 space-y-4">
        {/* ISLAND 1: LIVE ENTROPY TOWER DEFENSE */}
        {activeIsland === 'tresors' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-base font-bold text-[#132620]">
                Tour aux Trésors · Forge un bouclier incassable
              </h3>
              <p className="text-xs text-[#5A6E66] leading-relaxed">
                Tape ton propre mot de passe (inventé, sans ton prénom) ou clique des briques
                rapides : le moteur calcule son <strong>entropie réelle en bits</strong> ! Il faut
                au moins <strong>56 bits</strong> et <strong>10 caractères</strong> pour repousser
                l’attaque pirate.
              </p>

              <input
                type="text"
                value={pwdInput}
                onChange={(e) => {
                  setPwdInput(e.target.value.slice(0, 32));
                  setPirateWave('idle');
                }}
                placeholder="Ex: Comete-Panda#48!"
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-[#DCE8E2] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
              />

              <div className="flex flex-wrap gap-1.5">
                {['-Fusee', '#42!', '@Lune9', 'Tigre!'].map((piece) => (
                  <button
                    key={piece}
                    type="button"
                    onClick={() => {
                      setPwdInput((p) => (p + piece).slice(0, 32));
                      setPirateWave('idle');
                    }}
                    className="px-2.5 py-1 text-[11px] font-mono bg-white hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-lg text-[#132620] cursor-pointer"
                  >
                    + {piece}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleTestPirateAttack}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Lancer le test d’attaque pirate</span>
              </button>
            </div>

            {/* Live Energy Shield Visualizer */}
            <div className="lg:col-span-5 rounded-xl bg-[#132620] text-[#E6F4EE] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#A8C9BA]">Puissance du bouclier</span>
                <span className="font-mono font-bold text-[#7DE0B8]">{entropy.bits} bits</span>
              </div>
              <div className="h-3 w-full rounded-full bg-[#1F3A31] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${entropy.shieldPct}%`,
                    backgroundColor:
                      entropy.bits >= 56 ? '#22C55E' : entropy.bits >= 36 ? '#F59E0B' : '#EF4444',
                  }}
                />
              </div>
              <div className="text-[11px] space-y-1 text-[#CDEAE0]">
                <p>
                  Temps estimé pour un robot pirate : <strong className="text-white">{entropy.crackTime}</strong>
                </p>
                {entropy.weakReason && <p className="text-[#FDE047]">{entropy.weakReason}</p>}
              </div>

              {pirateWave === 'repelled' && (
                <p className="text-xs font-semibold text-[#7DE0B8] bg-[#168061]/30 border border-[#7DE0B8]/40 rounded-lg p-2.5">
                  Laser pirate dévié ! La Tour aux Trésors est sauvée.
                </p>
              )}
              {pirateWave === 'breached' && (
                <p className="text-xs font-semibold text-[#FCA5A5] bg-[#991B1B]/40 border border-[#F87171]/40 rounded-lg p-2.5">
                  Le pirate a forcé la porte ({entropy.bits} bits). Ajoute majuscules, chiffres et symboles !
                </p>
              )}
            </div>
          </div>
        )}

        {/* ISLAND 2: RIVER RAFT NAVIGATION */}
        {activeIsland === 'riviere' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <h3 className="text-sm font-bold text-[#132620]">
                Rivière de la Réalité · Rapide {raftStep + 1}/{RIVER_RAPIDS.length}
              </h3>
              <span className="font-mono text-[#0284C7]">
                Progression radeau : {Math.round(((cleared.includes('riviere') ? 3 : raftStep) / 3) * 100)}%
              </span>
            </div>

            {/* Simulated Email Client Card */}
            <div className="rounded-xl border border-[#DCE8E2] bg-white p-4 space-y-2">
              <p className="text-[11px] font-mono text-[#5A6E66]">
                De : <strong className="text-[#132620]">{RIVER_RAPIDS[raftStep].sender}</strong>
              </p>
              <p className="text-sm font-bold text-[#132620]">{RIVER_RAPIDS[raftStep].subject}</p>
              <p className="text-xs text-[#2A3E36] leading-relaxed">{RIVER_RAPIDS[raftStep].preview}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const cur = RIVER_RAPIDS[raftStep];
                  if (!cur.isTrap) {
                    setRiverLog(`Cap validé ! ${cur.reason}`);
                    if (raftStep + 1 >= RIVER_RAPIDS.length) markCleared('riviere');
                    else setRaftStep((s) => s + 1);
                  } else {
                    setRiverLog(`Écueil ! ${cur.reason}`);
                  }
                }}
                className="p-3.5 text-xs font-semibold rounded-xl bg-white hover:bg-[#E6F4EE] border border-[#DCE8E2] hover:border-[#168061] text-[#132620] cursor-pointer"
              >
                Rive gauche · Message fiable
              </button>
              <button
                type="button"
                onClick={() => {
                  const cur = RIVER_RAPIDS[raftStep];
                  if (cur.isTrap) {
                    setRiverLog(`Piège évité ! ${cur.reason}`);
                    if (raftStep + 1 >= RIVER_RAPIDS.length) markCleared('riviere');
                    else setRaftStep((s) => s + 1);
                  } else {
                    setRiverLog(`Fausse alerte ! ${cur.reason}`);
                  }
                }}
                className="p-3.5 text-xs font-semibold rounded-xl bg-white hover:bg-[#FEF2F2] border border-[#DCE8E2] hover:border-[#DC2626] text-[#132620] cursor-pointer"
              >
                Rive droite · Mirage / Phishing !
              </button>
            </div>

            {riverLog && (
              <p className="text-xs font-medium bg-white border border-[#DCE8E2] rounded-lg p-3 text-[#2A3E36]">
                {riverLog}
              </p>
            )}
          </div>
        )}

        {/* ISLAND 3: MINDFUL MOUNTAIN SORTING */}
        {activeIsland === 'montagne' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <h3 className="text-sm font-bold text-[#132620]">
                Montagne de la Prudence · Colis {packetIdx + 1}/{MOUNTAIN_PACKETS.length}
              </h3>
              <span className="text-[#5A6E66]">Choisis la bonne destination</span>
            </div>
            <div className="rounded-xl bg-white border border-[#DCE8E2] p-4 text-sm font-semibold text-[#132620]">
              {MOUNTAIN_PACKETS[packetIdx].title}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'vault' as const, label: 'Coffre privé (Jamais partagé)' },
                { id: 'friends' as const, label: 'Amis proches (Accord parent)' },
                { id: 'public' as const, label: 'Sommet public (Anonyme)' },
              ].map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    const cur = MOUNTAIN_PACKETS[packetIdx];
                    if (cur.target === zone.id) {
                      setLastDrop({ ok: true, text: `Exact ! ${cur.note}` });
                      if (packetIdx + 1 >= MOUNTAIN_PACKETS.length) markCleared('montagne');
                      else setPacketIdx((i) => i + 1);
                    } else {
                      setLastDrop({ ok: false, text: `Attention : ${cur.note}` });
                    }
                  }}
                  className="p-3 text-xs font-semibold bg-white hover:bg-[#E6F4EE] border border-[#DCE8E2] hover:border-[#168061] rounded-xl text-[#132620] cursor-pointer"
                >
                  {zone.label}
                </button>
              ))}
            </div>
            {lastDrop && (
              <p
                className={`text-xs font-medium p-3 rounded-lg border ${
                  lastDrop.ok
                    ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                    : 'bg-[#FFF7ED] border-[#FCD9B6] text-[#9A5B13]'
                }`}
              >
                {lastDrop.text}
              </p>
            )}
          </div>
        )}

        {/* ISLAND 4: KIND KINGDOM */}
        {activeIsland === 'bienveillance' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <h3 className="text-sm font-bold text-[#132620]">
                Royaume de la Bienveillance · Bulle {bubbleIdx + 1}/{KINDNESS_BUBBLES.length}
              </h3>
              <span className="font-mono text-[#7C3AED] font-semibold">Cœurs : {kindScore}/3</span>
            </div>
            <div className="rounded-xl bg-white border border-[#DCE8E2] p-4 text-sm font-semibold text-[#132620]">
              Message dans le chat : {KINDNESS_BUBBLES[bubbleIdx].text}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const b = KINDNESS_BUBBLES[bubbleIdx];
                  if (b.kind === 'nice') {
                    setKindScore((s) => s + 1);
                    setKindMsg('Cœur envoyé ! La bonne ambiance se propage dans le royaume.');
                    if (bubbleIdx + 1 >= KINDNESS_BUBBLES.length) markCleared('bienveillance');
                    else setBubbleIdx((i) => i + 1);
                  } else {
                    setKindMsg('Ce message est blessant : on ne l’encourage pas, on le bloque !');
                  }
                }}
                className="p-3.5 text-xs font-semibold bg-white hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl text-[#132620] cursor-pointer"
              >
                Envoyer un cœur positif
              </button>
              <button
                type="button"
                onClick={() => {
                  const b = KINDNESS_BUBBLES[bubbleIdx];
                  if (b.kind === 'mean') {
                    setKindScore((s) => s + 1);
                    setKindMsg(`Bravo ! Réflexe choisi : ${b.actionLabel}.`);
                    if (bubbleIdx + 1 >= KINDNESS_BUBBLES.length) markCleared('bienveillance');
                    else setBubbleIdx((i) => i + 1);
                  } else {
                    setKindMsg('Ce message était gentil et respectueux ! Pas besoin de le bloquer.');
                  }
                }}
                className="p-3.5 text-xs font-semibold bg-white hover:bg-[#F3E8FF] border border-[#DCE8E2] rounded-xl text-[#132620] cursor-pointer"
              >
                Bloquer, signaler & protéger
              </button>
            </div>
            {kindMsg && (
              <p className="text-xs font-medium bg-white border border-[#DCE8E2] rounded-lg p-3 text-[#2A3E36]">
                {kindMsg}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   2. CYBERSPRINTERS — VRAI JEU D'ARCADE CANVAS 60FPS À 3 VOIES + PORTAILS QUIZ
   ============================================================================ */

interface CanvasEntity {
  id: number;
  lane: 0 | 1 | 2;
  x: number;
  kind: 'villain' | 'battery' | 'shield';
}

const GATE_QUESTIONS = [
  {
    enWord: 'Password',
    prompt: 'Portail Cyber ! Quel « Password » résiste le mieux aux Cybervillains ?',
    choices: [
      { label: 'Lune-Tigre#74!', ok: true },
      { label: '12345678', ok: false },
    ],
  },
  {
    enWord: 'Update',
    prompt: 'Portail Cyber ! Pourquoi faire une « Security Update » sur ta tablette ?',
    choices: [
      { label: 'Pour boucher les failles de sécurité', ok: true },
      { label: 'Pour supprimer tes sauvegardes', ok: false },
    ],
  },
  {
    enWord: 'Device',
    prompt: 'Portail Cyber ! Avant de prêter un « Device » (tablette) à quelqu’un :',
    choices: [
      { label: 'Je me déconnecte de mes comptes', ok: true },
      { label: 'Je laisse mes mots de passe ouverts', ok: false },
    ],
  },
];

export function CyberSprintersPlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<'title' | 'playing' | 'gate' | 'won' | 'over'>('title');
  const [hud, setHud] = useState({ distance: 0, hearts: 3, score: 0, best: 0, shield: false });
  const [gateIdx, setGateIdx] = useState(0);
  const [gateHint, setGateHint] = useState<string | null>(null);

  // Mutable 60fps simulation refs
  const simRef = useRef({
    lane: 1 as 0 | 1 | 2,
    playerY: 110,
    distance: 0,
    hearts: 3,
    score: 0,
    shieldTimer: 0,
    nextGateAt: 45,
    spawnTimer: 0,
    stripeOffset: 0,
    entitySeq: 1,
    entities: [] as CanvasEntity[],
  });

  const moveLane = useCallback((dir: -1 | 1) => {
    const next = Math.max(0, Math.min(2, simRef.current.lane + dir)) as 0 | 1 | 2;
    simRef.current.lane = next;
  }, []);

  const setLaneDirect = useCallback((lane: 0 | 1 | 2) => {
    simRef.current.lane = lane;
  }, []);

  const startGame = () => {
    simRef.current = {
      lane: 1,
      playerY: 110,
      distance: 0,
      hearts: 3,
      score: 0,
      shieldTimer: 1.5,
      nextGateAt: 45,
      spawnTimer: 0.4,
      stripeOffset: 0,
      entitySeq: 1,
      entities: [],
    };
    setGateIdx(0);
    setGateHint(null);
    setHud((h) => ({ ...h, distance: 0, hearts: 3, score: 0, shield: true }));
    setGameState('playing');
  };

  // Keyboard controls (ArrowUp / ArrowDown / W / S)
  useEffect(() => {
    if (gameState !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveLane(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, moveLane]);

  // 60fps Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 680;
    const H = 220;
    const laneY = [46, 110, 174];
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAcc = 0;

    const drawFrame = () => {
      const s = simRef.current;
      // Dark emerald cyber track
      ctx.fillStyle = '#0F221C';
      ctx.fillRect(0, 0, W, H);

      // 3 lanes
      for (let l = 0; l < 3; l += 1) {
        ctx.fillStyle = l % 2 === 0 ? '#152E26' : '#18352C';
        ctx.fillRect(0, l * 64 + 14, W, 62);
      }

      // Dashed scrolling road lines
      ctx.strokeStyle = '#2B594A';
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 16]);
      ctx.lineDashOffset = s.stripeOffset;
      [78, 142].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Finish ribbon preview when close to 150m
      if (s.distance > 125) {
        const finishX = W - ((s.distance - 125) / 25) * (W - 95);
        ctx.fillStyle = '#7DE0B8';
        ctx.fillRect(finishX, 14, 8, H - 28);
      }

      // Draw entities
      for (const ent of s.entities) {
        const ey = laneY[ent.lane];
        if (ent.kind === 'villain') {
          ctx.fillStyle = '#DC2626';
          ctx.beginPath();
          ctx.roundRect(ent.x - 16, ey - 16, 32, 32, 8);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', ent.x, ey);
        } else if (ent.kind === 'battery') {
          ctx.fillStyle = '#16A34A';
          ctx.beginPath();
          ctx.roundRect(ent.x - 13, ey - 13, 26, 26, 7);
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⚡', ent.x, ey);
        } else {
          ctx.fillStyle = '#D97706';
          ctx.beginPath();
          ctx.arc(ent.x, ey, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('★', ent.x, ey);
        }
      }

      // Draw Player Sprinter
      const px = 86;
      const py = s.playerY;
      if (s.shieldTimer > 0) {
        ctx.strokeStyle = '#7DE0B8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#168061';
      ctx.beginPath();
      ctx.roundRect(px - 18, py - 16, 36, 32, 10);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TOI', px, py);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (gameState === 'playing') {
        const s = simRef.current;
        const speed = 250 + s.distance * 0.9;
        s.stripeOffset += speed * dt;
        s.distance += dt * 11;
        s.score += Math.round(dt * 25);
        if (s.shieldTimer > 0) s.shieldTimer = Math.max(0, s.shieldTimer - dt);

        // Smooth vertical interpolation between lanes
        const targetY = laneY[s.lane];
        s.playerY += (targetY - s.playerY) * Math.min(1, dt * 16);

        // Spawn obstacles & collectibles
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          s.spawnTimer = Math.max(0.52, 0.95 - s.distance * 0.002);
          const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
          const roll = Math.random();
          const kind = roll < 0.56 ? 'villain' : roll < 0.88 ? 'battery' : 'shield';
          s.entities.push({ id: s.entitySeq++, lane, x: W + 24, kind });
        }

        // Move & check collisions
        const surviving: CanvasEntity[] = [];
        for (const ent of s.entities) {
          ent.x -= speed * dt;
          if (ent.x < -30) continue;
          const hitX = Math.abs(ent.x - 86) < 28;
          const hitY = Math.abs(laneY[ent.lane] - s.playerY) < 26;
          if (hitX && hitY) {
            if (ent.kind === 'battery') {
              s.score += 75;
              s.distance += 6;
            } else if (ent.kind === 'shield') {
              s.shieldTimer = 4.5;
              s.score += 100;
            } else if (ent.kind === 'villain') {
              if (s.shieldTimer > 0) {
                s.shieldTimer = 0;
                s.score += 50;
              } else {
                s.hearts -= 1;
                s.shieldTimer = 1.2;
                if (s.hearts <= 0) {
                  setHud((prev) => ({
                    distance: Math.round(s.distance),
                    hearts: 0,
                    score: s.score,
                    best: Math.max(prev.best, s.score),
                    shield: false,
                  }));
                  setGameState('over');
                  return;
                }
              }
            }
            continue;
          }
          surviving.push(ent);
        }
        s.entities = surviving;

        // Check Quiz Gate
        if (s.distance >= s.nextGateAt && s.nextGateAt < 140) {
          s.nextGateAt += 48;
          setGateHint(null);
          setHud((prev) => ({
            ...prev,
            distance: Math.round(s.distance),
            hearts: s.hearts,
            score: s.score,
            shield: s.shieldTimer > 0,
          }));
          setGameState('gate');
          drawFrame();
          return;
        }

        // Check Victory at 150m
        if (s.distance >= 150) {
          s.distance = 150;
          setHud((prev) => ({
            distance: 150,
            hearts: s.hearts,
            score: s.score + 200,
            best: Math.max(prev.best, s.score + 200),
            shield: s.shieldTimer > 0,
          }));
          setGameState('won');
          onComplete();
          drawFrame();
          return;
        }

        hudSyncAcc += dt;
        if (hudSyncAcc > 0.1) {
          hudSyncAcc = 0;
          setHud((prev) => ({
            ...prev,
            distance: Math.round(s.distance),
            hearts: s.hearts,
            score: s.score,
            shield: s.shieldTimer > 0,
          }));
        }
      }

      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameState, onComplete]);

  const handleGateChoice = (ok: boolean) => {
    if (ok) {
      simRef.current.shieldTimer = 4;
      simRef.current.score += 150;
      simRef.current.distance += 10;
      setGateIdx((i) => (i + 1) % GATE_QUESTIONS.length);
      setGameState('playing');
    } else {
      setGateHint('Essaie l’autre réponse pour ouvrir le portail de sécurité !');
    }
  };

  return (
    <div className="space-y-4">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#132620] text-white px-4 py-3 text-xs tabular-nums">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Distance : <strong className="font-mono text-[#7DE0B8]">{hud.distance}/150m</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-[#F87171]" aria-hidden="true" />
            <strong>{hud.hearts}/3</strong>
          </span>
          <span>
            Score : <strong className="font-mono">{hud.score}</strong>
          </span>
          {hud.shield && (
            <span className="text-[#7DE0B8] font-semibold inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Bouclier actif
            </span>
          )}
        </div>
        <span className="text-[#A8C9BA]">
          {isCompleted ? 'Course validée' : 'Flèches ↑ ↓ ou clique sur une voie'}
        </span>
      </div>

      {/* Real 60fps Canvas Track */}
      <div className="relative rounded-xl overflow-hidden border border-[#DCE8E2] bg-[#0F221C]">
        <canvas
          ref={canvasRef}
          width={680}
          height={220}
          onClick={(e) => {
            if (gameState !== 'playing') return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relY = (e.clientY - rect.top) / rect.height;
            setLaneDirect(relY < 0.34 ? 0 : relY < 0.67 ? 1 : 2);
          }}
          className="w-full h-auto block cursor-pointer"
        />

        {gameState === 'title' && (
          <div className="absolute inset-0 bg-[#0F221C]/85 flex flex-col items-center justify-center p-4 text-center text-white gap-3">
            <p className="text-base font-bold">CyberSprinters Arcade (60fps)</p>
            <p className="text-xs text-[#CDEAE0] max-w-md">
              Change de voie avec <strong>↑ / ↓</strong> ou en cliquant sur la piste. Évite les
              blocs rouges (!), attrape les éclairs (⚡) et boucliers (★) jusqu’à 150m !
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#168061] hover:bg-[#11694F] text-white rounded-xl cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Démarrer la course</span>
            </button>
          </div>
        )}

        {gameState === 'gate' && (
          <div className="absolute inset-0 bg-[#0F221C]/92 flex flex-col items-center justify-center p-4 text-center text-white gap-3">
            <p className="text-xs font-mono text-[#7DE0B8]">
              Mot anglais clé : {GATE_QUESTIONS[gateIdx].enWord}
            </p>
            <p className="text-sm font-bold max-w-md">{GATE_QUESTIONS[gateIdx].prompt}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {GATE_QUESTIONS[gateIdx].choices.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => handleGateChoice(c.ok)}
                  className="px-4 py-2 text-xs font-semibold bg-white text-[#132620] hover:bg-[#E6F4EE] rounded-lg cursor-pointer"
                >
                  {c.label}
                </button>
              ))}
            </div>
            {gateHint && <p className="text-xs text-[#FDE047]">{gateHint}</p>}
          </div>
        )}

        {(gameState === 'won' || gameState === 'over') && (
          <div className="absolute inset-0 bg-[#0F221C]/90 flex flex-col items-center justify-center p-4 text-center text-white gap-3">
            <p className="text-base font-bold inline-flex items-center gap-2">
              {gameState === 'won' ? (
                <>
                  <Zap className="w-5 h-5 text-[#FDE047]" aria-hidden="true" />
                  <span>Ligne d’arrivée 150m franchie ! Score : {hud.score}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-5 h-5 text-[#F87171]" aria-hidden="true" />
                  <span>Course terminée à {hud.distance}m ! Score : {hud.score}</span>
                </>
              )}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#168061] hover:bg-[#11694F] text-white rounded-xl cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Rejouer</span>
            </button>
          </div>
        )}
      </div>

      {/* Touch / Mouse Lane Buttons for Tablets */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={gameState !== 'playing'}
            onClick={() => moveLane(-1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold bg-[#F3F7F5] hover:bg-[#E6F4EE] disabled:opacity-40 border border-[#DCE8E2] rounded-lg text-[#132620] cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Monter</span>
          </button>
          <button
            type="button"
            disabled={gameState !== 'playing'}
            onClick={() => moveLane(1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold bg-[#F3F7F5] hover:bg-[#E6F4EE] disabled:opacity-40 border border-[#DCE8E2] rounded-lg text-[#132620] cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Descendre</span>
          </button>
        </div>
        <span className="text-[11px] text-[#5A6E66]">
          Rouge = Cybervillain · ⚡ = Turbo · ★ = Bouclier
        </span>
      </div>
    </div>
  );
}
