import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Flag,
  Lock,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';

interface PlatformPlayProps {
  onComplete: () => void;
  isCompleted: boolean;
}

/* ============================================================================
   3. SCRATCH — STUDIO BLOCS ANIMÉ PAS-À-PAS AVEC LUTIN ROBOT SUR SCÈNE 2D
   ============================================================================ */

interface ScratchBlock {
  id: string;
  label: string;
  color: string;
}

const SCRATCH_PALETTE: ScratchBlock[] = [
  { id: 'when-flag', label: 'Quand drapeau vert cliqué', color: '#D97706' },
  { id: 'walk-vault', label: 'Avancer le robot vers le coffre', color: '#2563EB' },
  { id: 'ask-code', label: 'Demander "Code secret ?"', color: '#0284C7' },
  { id: 'if-match', label: 'Si réponse = 4829 alors', color: '#EA580C' },
  { id: 'open-vault', label: 'Ouvrir le coffre-fort', color: '#168061' },
  { id: 'say-bravo', label: 'Dire "Coffre déverrouillé !"', color: '#7C3AED' },
  { id: 'else-alarm', label: 'Sinon déclencher la sirène', color: '#DC2626' },
];

export function ScratchPlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const [script, setScript] = useState<string[]>(['when-flag', 'walk-vault', 'ask-code']);
  const [testCode, setTestCode] = useState('4829');
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [robotX, setRobotX] = useState(14);
  const [speech, setSpeech] = useState<string>('Prêt ! Clique sur le drapeau vert.');
  const [vaultStatus, setVaultStatus] = useState<'locked' | 'open' | 'alarm'>('locked');
  const [isRunning, setIsRunning] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const addBlock = (id: string) => {
    if (isRunning || script.includes(id) || script.length >= 7) return;
    setScript((prev) => [...prev, id]);
  };

  const removeBlock = (idx: number) => {
    if (isRunning) return;
    setScript((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveBlock = (idx: number, delta: -1 | 1) => {
    if (isRunning) return;
    const target = idx + delta;
    if (target < 0 || target >= script.length) return;
    setScript((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const runAnimatedScript = () => {
    clearTimers();
    setRobotX(14);
    setVaultStatus('locked');
    setSpeech('Démarrage du programme...');
    setActiveStepIdx(null);

    if (script[0] !== 'when-flag') {
      setSpeech('Erreur : place « Quand drapeau vert cliqué » en 1er bloc !');
      return;
    }

    setIsRunning(true);
    let asked = false;
    let checkedMatch = false;
    let codeMatches = testCode.trim() === '4829';

    script.forEach((blockId, idx) => {
      const tid = window.setTimeout(() => {
        setActiveStepIdx(idx);

        if (blockId === 'when-flag') {
          setSpeech('Drapeau vert cliqué !');
        } else if (blockId === 'walk-vault') {
          setRobotX(62);
          setSpeech('J’avance jusqu’au coffre...');
        } else if (blockId === 'ask-code') {
          asked = true;
          setSpeech(`Code saisi : "${testCode.trim() || '(vide)'}"`);
        } else if (blockId === 'if-match') {
          checkedMatch = asked;
          setSpeech(
            asked
              ? codeMatches
                ? 'Condition VRAIE : 4829 = 4829 !'
                : 'Condition FAUSSE : mauvais code !'
              : 'Il faut d’abord le bloc "Demander Code secret" !'
          );
        } else if (blockId === 'open-vault') {
          if (checkedMatch && codeMatches) {
            setVaultStatus('open');
            setSpeech('Coffre ouvert en sécurité !');
            onComplete();
          } else if (!checkedMatch) {
            setSpeech('Bloqué : ajoute "Si réponse = 4829" avant d’ouvrir !');
          }
        } else if (blockId === 'say-bravo') {
          if (checkedMatch && codeMatches) {
            setSpeech('Coffre déverrouillé ! Bravo !');
          }
        } else if (blockId === 'else-alarm') {
          if (checkedMatch && !codeMatches) {
            setVaultStatus('alarm');
            setSpeech('Alerte intrus ! Sirène activée !');
            onComplete();
          }
        }

        if (idx === script.length - 1) {
          const endId = window.setTimeout(() => {
            setActiveStepIdx(null);
            setIsRunning(false);
          }, 500);
          timersRef.current.push(endId);
        }
      }, idx * 520);
      timersRef.current.push(tid);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Palette */}
      <div className="lg:col-span-4 rounded-xl border border-[#DCE8E2] bg-[#F8FBFA] p-4 space-y-2.5">
        <p className="text-xs font-bold text-[#132620]">1. Palette de blocs Scratch</p>
        <div className="space-y-2">
          {SCRATCH_PALETTE.map((block) => {
            const used = script.includes(block.id);
            return (
              <button
                key={block.id}
                type="button"
                disabled={used || isRunning}
                onClick={() => addBlock(block.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white transition-opacity ${
                  used || isRunning ? 'opacity-40 cursor-not-allowed' : 'hover:opacity-95 cursor-pointer'
                }`}
                style={{ backgroundColor: block.color }}
              >
                <span className="truncate">{block.label}</span>
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Script Stack with live active highlight */}
      <div className="lg:col-span-4 rounded-xl border border-[#DCE8E2] bg-white p-4 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#132620]">2. Script assemblé ({script.length}/7)</span>
            <button
              type="button"
              disabled={isRunning}
              onClick={() => {
                setScript(['when-flag']);
                setRobotX(14);
                setVaultStatus('locked');
                setSpeech('Script réinitialisé.');
              }}
              className="text-[11px] text-[#5A6E66] hover:text-[#132620] cursor-pointer"
            >
              Vider
            </button>
          </div>
          <div className="space-y-1.5 min-h-48 p-2 rounded-lg bg-[#F8FBFA] border border-dashed border-[#C7DBD1]">
            {script.map((blockId, idx) => {
              const meta = SCRATCH_PALETTE.find((b) => b.id === blockId);
              if (!meta) return null;
              const executing = activeStepIdx === idx;
              return (
                <div
                  key={blockId}
                  className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-white transition-transform ${
                    executing ? 'ring-2 ring-[#FDE047] scale-[1.02]' : ''
                  }`}
                  style={{ backgroundColor: meta.color }}
                >
                  <span className="truncate">
                    {idx + 1}. {meta.label}
                  </span>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={isRunning || idx === 0}
                      onClick={() => moveBlock(idx, -1)}
                      aria-label="Monter ce bloc"
                      className="px-1 text-[10px] hover:bg-black/20 rounded disabled:opacity-30 cursor-pointer"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={isRunning || idx === script.length - 1}
                      onClick={() => moveBlock(idx, 1)}
                      aria-label="Descendre ce bloc"
                      className="px-1 text-[10px] hover:bg-black/20 rounded disabled:opacity-30 cursor-pointer"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() => removeBlock(idx)}
                      aria-label={`Retirer ${meta.label}`}
                      className="p-0.5 hover:bg-black/20 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={isRunning}
          onClick={runAnimatedScript}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-50 rounded-xl cursor-pointer"
        >
          <Flag className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isRunning ? 'Exécution en cours...' : 'Lancer le Drapeau vert'}</span>
        </button>
      </div>

      {/* Live Animated 2D Scratch Stage */}
      <div className="lg:col-span-4 rounded-xl border border-[#DCE8E2] bg-[#F8FBFA] p-4 flex flex-col justify-between space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#132620]">3. Scène animée</span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#168061]">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Validé
            </span>
          )}
        </div>

        {/* 2D Animated Canvas Stage */}
        <div
          className={`relative h-44 rounded-xl border overflow-hidden transition-colors ${
            vaultStatus === 'open'
              ? 'bg-[#E6F4EE] border-[#168061]'
              : vaultStatus === 'alarm'
              ? 'bg-[#FEF2F2] border-[#DC2626]'
              : 'bg-white border-[#DCE8E2]'
          }`}
        >
          {/* Floor grid */}
          <div className="absolute inset-x-0 bottom-0 h-10 bg-[#EAF2EE] border-t border-[#DCE8E2]" />

          {/* Speech Bubble */}
          <div
            className="absolute top-3 left-3 right-3 bg-white border border-[#DCE8E2] rounded-xl px-3 py-2 text-[11px] font-medium text-[#132620] shadow-xs"
          >
            {speech}
          </div>

          {/* Animated Robot Sprite */}
          <div
            className="absolute bottom-6 -translate-x-1/2 transition-all duration-500 ease-out flex flex-col items-center"
            style={{ left: `${robotX}%` }}
          >
            <div className="w-10 h-10 rounded-xl bg-[#168061] border-2 border-[#0F5C45] text-white flex items-center justify-center text-[11px] font-bold">
              BOT
            </div>
          </div>

          {/* Vault Sprite on Right */}
          <div className="absolute bottom-6 right-5 flex flex-col items-center">
            <div
              className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center transition-colors ${
                vaultStatus === 'open'
                  ? 'bg-[#DCFCE7] border-[#16A34A] text-[#15803D]'
                  : vaultStatus === 'alarm'
                  ? 'bg-[#FEE2E2] border-[#DC2626] text-[#B91C1C]'
                  : 'bg-[#E2E8F0] border-[#64748B] text-[#334155]'
              }`}
            >
              {vaultStatus === 'open' ? (
                <Unlock className="w-5 h-5" aria-hidden="true" />
              ) : vaultStatus === 'alarm' ? (
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-[#5A6E66]">
            Code testé sur la scène (vrai code : 4829)
          </span>
          <input
            type="text"
            value={testCode}
            onChange={(e) => setTestCode(e.target.value.slice(0, 8))}
            className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DCE8E2] bg-white text-[#132620]"
          />
        </label>
      </div>
    </div>
  );
}

/* ============================================================================
   4. CODE.ORG — LABYRINTHE ANIMÉ PAS-À-PAS (4 NIVEAUX + GEMMES + VITESSE)
   ============================================================================ */

type MazeCmd = 'forward' | 'left' | 'right' | 'repeat3';

interface MazeLevel {
  title: string;
  size: number;
  start: { x: number; y: number; dir: 0 | 1 | 2 | 3 };
  goal: { x: number; y: number };
  walls: string[];
  gems: string[];
  optimalBlocks: number;
  hint: string;
}

const MAZE_LEVELS: MazeLevel[] = [
  {
    title: 'Niv. 1 · Ligne droite',
    size: 5,
    start: { x: 0, y: 2, dir: 0 },
    goal: { x: 3, y: 2 },
    walls: ['1,1', '2,1', '1,3', '2,3'],
    gems: ['2,2'],
    optimalBlocks: 1,
    hint: 'Astuce : un seul bloc « Répéter ×3 { Avancer } » suffit pour un score parfait !',
  },
  {
    title: 'Niv. 2 · Le virage lave',
    size: 5,
    start: { x: 0, y: 1, dir: 0 },
    goal: { x: 2, y: 3 },
    walls: ['0,2', '1,2', '3,1', '3,2', '1,3'],
    gems: ['2,1'],
    optimalBlocks: 5,
    hint: 'Avance 2 fois, tourne à droite, puis avance 2 fois.',
  },
  {
    title: 'Niv. 3 · Double boucle',
    size: 5,
    start: { x: 0, y: 4, dir: 0 },
    goal: { x: 3, y: 1 },
    walls: ['1,3', '2,3', '2,2', '0,2', '4,2'],
    gems: ['3,4', '3,2'],
    optimalBlocks: 3,
    hint: 'Répéter ×3 Avancer, Tourner gauche, puis Répéter ×3 Avancer !',
  },
  {
    title: 'Niv. 4 · Escalier gemmes',
    size: 5,
    start: { x: 0, y: 0, dir: 0 },
    goal: { x: 3, y: 3 },
    walls: ['2,0', '3,0', '0,2', '1,3', '4,1'],
    gems: ['1,1', '2,2'],
    optimalBlocks: 9,
    hint: 'Descends en escalier : Avancer, Droite, Avancer, Gauche… jusqu’à l’étoile !',
  },
];

const DIR_ARROWS = ['→', '↓', '←', '↑'] as const;
const DIR_DELTAS = [
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: -1 },
] as const;

export function CodeOrgPlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [commands, setCommands] = useState<MazeCmd[]>([]);
  const [clearedLevels, setClearedLevels] = useState<number[]>([]);
  const [fastSpeed, setFastSpeed] = useState(false);
  const level = MAZE_LEVELS[levelIdx];
  const [pos, setPos] = useState(level.start);
  const [collectedGems, setCollectedGems] = useState<string[]>([]);
  const [runningCmdIdx, setRunningCmdIdx] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [feedback, setFeedback] = useState<string>(level.hint);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const loadLevel = (idx: number) => {
    clearTimers();
    setIsRunning(false);
    setRunningCmdIdx(null);
    setLevelIdx(idx);
    setCommands([]);
    setPos(MAZE_LEVELS[idx].start);
    setCollectedGems([]);
    setFeedback(MAZE_LEVELS[idx].hint);
  };

  const runMazeAnimated = () => {
    if (commands.length === 0) {
      setFeedback('Ajoute au moins un bloc avant de lancer le robot.');
      return;
    }
    clearTimers();
    setPos(level.start);
    setCollectedGems([]);
    setIsRunning(true);
    setFeedback('Le robot exécute ton algorithme pas à pas...');

    // Expand commands while preserving source block index
    const atomicSteps: { cmd: 'forward' | 'left' | 'right'; srcIdx: number }[] = [];
    commands.forEach((c, idx) => {
      if (c === 'repeat3') {
        atomicSteps.push({ cmd: 'forward', srcIdx: idx });
        atomicSteps.push({ cmd: 'forward', srcIdx: idx });
        atomicSteps.push({ cmd: 'forward', srcIdx: idx });
      } else {
        atomicSteps.push({ cmd: c, srcIdx: idx });
      }
    });

    // Precompute trajectory
    let cur = { ...level.start };
    const frames: {
      pos: typeof cur;
      srcIdx: number;
      gems: string[];
      crashed: boolean;
    }[] = [];
    const gemsFound: string[] = [];

    for (const step of atomicSteps) {
      if (step.cmd === 'left') {
        cur = { ...cur, dir: ((cur.dir + 3) % 4) as 0 | 1 | 2 | 3 };
        frames.push({ pos: { ...cur }, srcIdx: step.srcIdx, gems: [...gemsFound], crashed: false });
      } else if (step.cmd === 'right') {
        cur = { ...cur, dir: ((cur.dir + 1) % 4) as 0 | 1 | 2 | 3 };
        frames.push({ pos: { ...cur }, srcIdx: step.srcIdx, gems: [...gemsFound], crashed: false });
      } else {
        const nx = cur.x + DIR_DELTAS[cur.dir].dx;
        const ny = cur.y + DIR_DELTAS[cur.dir].dy;
        if (
          nx < 0 ||
          ny < 0 ||
          nx >= level.size ||
          ny >= level.size ||
          level.walls.includes(`${nx},${ny}`)
        ) {
          frames.push({ pos: { ...cur }, srcIdx: step.srcIdx, gems: [...gemsFound], crashed: true });
          break;
        }
        cur = { ...cur, x: nx, y: ny };
        const key = `${nx},${ny}`;
        if (level.gems.includes(key) && !gemsFound.includes(key)) {
          gemsFound.push(key);
        }
        frames.push({ pos: { ...cur }, srcIdx: step.srcIdx, gems: [...gemsFound], crashed: false });
      }
    }

    const delay = fastSpeed ? 180 : 340;
    frames.forEach((frame, i) => {
      const tid = window.setTimeout(() => {
        setRunningCmdIdx(frame.srcIdx);
        setPos(frame.pos);
        setCollectedGems(frame.gems);

        if (frame.crashed) {
          setFeedback('Oups ! Le robot a touché de la lave ou un mur. Corrige ton programme !');
          setIsRunning(false);
          setRunningCmdIdx(null);
          return;
        }

        if (i === frames.length - 1) {
          setIsRunning(false);
          setRunningCmdIdx(null);
          if (frame.pos.x === level.goal.x && frame.pos.y === level.goal.y) {
            const perf =
              commands.length <= level.optimalBlocks
                ? 'Score PARFAIT (nombre optimal de blocs) !'
                : `Réussi en ${commands.length} blocs !`;
            setFeedback(`Bravo ! Étoile atteinte · ${perf}`);
            setClearedLevels((prev) => {
              const next = prev.includes(levelIdx) ? prev : [...prev, levelIdx];
              if (next.length >= 2) onComplete();
              return next;
            });
          } else {
            setFeedback('Le robot s’est arrêté avant l’étoile. Ajoute ou ajuste un bloc !');
          }
        }
      }, (i + 1) * delay);
      timersRef.current.push(tid);
    });
  };

  const CMD_LABELS: Record<MazeCmd, string> = {
    forward: 'Avancer',
    left: 'Tourner gauche',
    right: 'Tourner droite',
    repeat3: 'Répéter ×3 { Avancer }',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E7F0EB] rounded-lg">
          {MAZE_LEVELS.map((lv, idx) => (
            <button
              key={lv.title}
              type="button"
              onClick={() => loadLevel(idx)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                levelIdx === idx ? 'bg-white text-[#132620] font-semibold' : 'text-[#5A6E66]'
              }`}
            >
              {clearedLevels.includes(idx) ? '✓ ' : ''}
              Niv. {idx + 1}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setFastSpeed((s) => !s)}
            className="px-2.5 py-1 rounded-md border border-[#DCE8E2] bg-white text-[#132620] font-medium cursor-pointer"
          >
            Vitesse : {fastSpeed ? 'Rapide' : 'Pas à pas'}
          </button>
          <span className="font-mono text-[#168061] tabular-nums">
            {clearedLevels.length}/{MAZE_LEVELS.length} {isCompleted ? '· Validé' : '(2 requis)'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Animated Grid Stage */}
        <div className="lg:col-span-5 rounded-xl border border-[#DCE8E2] bg-[#F8FBFA] p-4 flex flex-col items-center justify-center gap-3">
          <p className="text-xs font-bold text-[#132620]">{level.title}</p>
          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: level.size * level.size }).map((_, i) => {
              const x = i % level.size;
              const y = Math.floor(i / level.size);
              const key = `${x},${y}`;
              const isWall = level.walls.includes(key);
              const isPlayer = pos.x === x && pos.y === y;
              const isGoal = level.goal.x === x && level.goal.y === y;
              const hasGem = level.gems.includes(key) && !collectedGems.includes(key);
              return (
                <div
                  key={key}
                  className={`w-11 h-11 rounded-lg border flex items-center justify-center text-sm font-bold transition-all duration-200 ${
                    isWall
                      ? 'bg-[#7F1D1D] border-[#991B1B] text-[#FCA5A5]'
                      : isPlayer
                      ? 'bg-[#168061] border-[#0F5C45] text-white scale-105'
                      : isGoal
                      ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                      : hasGem
                      ? 'bg-[#E0F2FE] border-[#38BDF8] text-[#0284C7]'
                      : 'bg-white border-[#DCE8E2]'
                  }`}
                >
                  {isPlayer ? DIR_ARROWS[pos.dir] : isGoal ? '★' : hasGem ? '◆' : isWall ? '▲' : ''}
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-[#5A6E66] tabular-nums">
            Gemmes ramassées : {collectedGems.length}/{level.gems.length} · Objectif optimal : ≤{' '}
            {level.optimalBlocks} blocs
          </p>
        </div>

        {/* Program Workspace */}
        <div className="lg:col-span-7 rounded-xl border border-[#DCE8E2] bg-white p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['forward', 'left', 'right', 'repeat3'] as MazeCmd[]).map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  disabled={isRunning}
                  onClick={() => commands.length < 12 && setCommands((prev) => [...prev, cmd])}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg text-white cursor-pointer disabled:opacity-40 ${
                    cmd === 'repeat3' ? 'bg-[#D97706]' : 'bg-[#0284C7]'
                  }`}
                >
                  + {CMD_LABELS[cmd]}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-[#F8FBFA] border border-[#E2ECE7] min-h-24 space-y-1.5">
              <p className="text-[11px] font-semibold text-[#5A6E66]">
                Programme ({commands.length}/12 blocs) :
              </p>
              {commands.length === 0 ? (
                <p className="text-xs text-[#7B9188]">Clique sur les blocs pour coder le trajet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {commands.map((cmd, idx) => (
                    <button
                      key={`${cmd}-${idx}`}
                      type="button"
                      disabled={isRunning}
                      onClick={() => setCommands((prev) => prev.filter((_, i) => i !== idx))}
                      className={`px-2.5 py-1 text-[11px] font-mono rounded-md border transition-colors cursor-pointer ${
                        runningCmdIdx === idx
                          ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E] font-bold'
                          : 'bg-white border-[#C7DBD1] text-[#132620] hover:bg-[#FEF2F2]'
                      }`}
                    >
                      {idx + 1}. {CMD_LABELS[cmd]} ×
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-[#2A3E36] bg-[#F8FBFA] border border-[#E2ECE7] rounded-lg p-3">
              {feedback}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isRunning}
                onClick={runMazeAnimated}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-50 rounded-lg cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isRunning ? 'En mouvement...' : 'Exécuter'}</span>
              </button>
              <button
                type="button"
                onClick={() => loadLevel(levelIdx)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5A6E66] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. CODECOMBAT — VRAI INTERPRÉTEUR PYTHON (BOUCLES FOR, ARGUMENTS, COMBAT ANIMÉ)
   ============================================================================ */

interface DungeonLevel {
  title: string;
  start: { x: number; y: number };
  gem: { x: number; y: number };
  walls: string[];
  ogre?: { x: number; y: number; hp: number };
  starterCode: string;
  tip: string;
}

const DUNGEON_LEVELS: DungeonLevel[] = [
  {
    title: 'Donjon 1 · Déplacements Python',
    start: { x: 0, y: 1 },
    gem: { x: 3, y: 2 },
    walls: ['1,0', '2,0', '0,2', '1,2', '2,2'],
    starterCode: 'hero.moveRight(3)\nhero.moveDown()\n',
    tip: 'Tu peux passer un nombre à moveRight(3) ou écrire plusieurs lignes ! Lance le code pour voir.',
  },
  {
    title: 'Donjon 2 · Boucle for Python',
    start: { x: 0, y: 2 },
    gem: { x: 4, y: 0 },
    walls: ['0,0', '1,0', '2,0', '3,0', '1,1', '2,1', '3,1'],
    starterCode: 'for i in range(4):\n  hero.moveRight()\nhero.moveUp(2)\n',
    tip: 'Une vraie boucle for i in range(n): répète les lignes indentées dessous !',
  },
  {
    title: 'Donjon 3 · Combat contre l’Ogre',
    start: { x: 0, y: 1 },
    gem: { x: 4, y: 1 },
    walls: ['0,0', '1,0', '2,0', '3,0', '4,0', '0,2', '1,2', '2,2', '3,2', '4,2'],
    ogre: { x: 2, y: 1, hp: 2 },
    starterCode:
      'hero.moveRight()\nfor i in range(2):\n  hero.attack("ogre")\nhero.moveRight(3)\n',
    tip: 'L’ogre a 2 PV : frappe-le 2 fois avec attack("ogre") avant de traverser sa case !',
  },
];

interface PyAction {
  kind: 'move' | 'attack';
  dx?: number;
  dy?: number;
  lineNo: number;
}

function parseMiniPython(source: string): { ok: true; actions: PyAction[] } | { ok: false; error: string } {
  const rawLines = source.split('\n');
  const actions: PyAction[] = [];

  const parseSingleStmt = (stmt: string, lineNo: number): PyAction[] | string => {
    const moveMatch = stmt.match(/^hero\.move(Right|Left|Up|Down)\((\d*)\)$/);
    if (moveMatch) {
      const dir = moveMatch[1];
      const count = moveMatch[2] ? Math.min(8, Math.max(1, Number(moveMatch[2]))) : 1;
      const delta =
        dir === 'Right'
          ? { dx: 1, dy: 0 }
          : dir === 'Left'
          ? { dx: -1, dy: 0 }
          : dir === 'Up'
          ? { dx: 0, dy: -1 }
          : { dx: 0, dy: 1 };
      return Array.from({ length: count }, () => ({ kind: 'move' as const, ...delta, lineNo }));
    }
    if (/^hero\.attack\((["'])ogre\1\)$/.test(stmt)) {
      return [{ kind: 'attack', lineNo }];
    }
    return `Erreur Python ligne ${lineNo} : commande « ${stmt} » inconnue.`;
  };

  let i = 0;
  while (i < rawLines.length) {
    const raw = rawLines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      i += 1;
      continue;
    }

    const forMatch = trimmed.match(/^for\s+[a-zA-Z_]\w*\s+in\s+range\((\d+)\)\s*:$/);
    if (forMatch) {
      const repeats = Math.min(10, Number(forMatch[1]));
      const bodyLines: { text: string; lineNo: number }[] = [];
      i += 1;
      while (i < rawLines.length && (/^\s+/.test(rawLines[i]) || !rawLines[i].trim())) {
        const inner = rawLines[i].trim();
        if (inner && !inner.startsWith('#')) {
          bodyLines.push({ text: inner, lineNo: i + 1 });
        }
        i += 1;
      }
      if (bodyLines.length === 0) {
        return { ok: false, error: `Erreur ligne ${i} : une boucle for doit contenir au moins une ligne indentée (2 espaces).` };
      }
      for (let r = 0; r < repeats; r += 1) {
        for (const b of bodyLines) {
          const parsed = parseSingleStmt(b.text, b.lineNo);
          if (typeof parsed === 'string') return { ok: false, error: parsed };
          actions.push(...parsed);
        }
      }
      continue;
    }

    const parsed = parseSingleStmt(trimmed, i + 1);
    if (typeof parsed === 'string') return { ok: false, error: parsed };
    actions.push(...parsed);
    i += 1;
  }

  return { ok: true, actions };
}

export function CodeCombatPlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const [lvIdx, setLvIdx] = useState(0);
  const level = DUNGEON_LEVELS[lvIdx];
  const [code, setCode] = useState(level.starterCode);
  const [heroPos, setHeroPos] = useState(level.start);
  const [ogreHp, setOgreHp] = useState(level.ogre?.hp ?? 0);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [solved, setSolved] = useState<number[]>([]);
  const [output, setOutput] = useState<string>(level.tip);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const selectLevel = (idx: number) => {
    clearTimers();
    const lv = DUNGEON_LEVELS[idx];
    setIsRunning(false);
    setActiveLine(null);
    setLvIdx(idx);
    setCode(lv.starterCode);
    setHeroPos(lv.start);
    setOgreHp(lv.ogre?.hp ?? 0);
    setOutput(lv.tip);
  };

  const runPythonAnimated = () => {
    clearTimers();
    const parsed = parseMiniPython(code);
    if (!parsed.ok) {
      setOutput(parsed.error);
      return;
    }
    if (parsed.actions.length === 0) {
      setOutput('Écris au moins une commande Python pour faire bouger ton héros.');
      return;
    }

    setHeroPos(level.start);
    setOgreHp(level.ogre?.hp ?? 0);
    setIsRunning(true);
    setOutput('Exécution du script Python pas à pas...');

    let cur = { ...level.start };
    let hp = level.ogre?.hp ?? 0;
    const frames: { pos: typeof cur; hp: number; lineNo: number; err?: string }[] = [];

    for (const act of parsed.actions) {
      if (act.kind === 'attack') {
        if (level.ogre && hp > 0 && Math.abs(cur.x - level.ogre.x) + Math.abs(cur.y - level.ogre.y) <= 1) {
          hp -= 1;
          frames.push({ pos: { ...cur }, hp, lineNo: act.lineNo });
        } else {
          frames.push({
            pos: { ...cur },
            hp,
            lineNo: act.lineNo,
            err: `Ligne ${act.lineNo} : approche-toi d’abord de l’ogre avant attack("ogre") !`,
          });
          break;
        }
      } else {
        const nx = cur.x + (act.dx ?? 0);
        const ny = cur.y + (act.dy ?? 0);
        if (nx < 0 || ny < 0 || nx >= 5 || ny >= 3 || level.walls.includes(`${nx},${ny}`)) {
          frames.push({
            pos: { ...cur },
            hp,
            lineNo: act.lineNo,
            err: `Ligne ${act.lineNo} : mur bloquant en (${nx}, ${ny}).`,
          });
          break;
        }
        if (hp > 0 && level.ogre && nx === level.ogre.x && ny === level.ogre.y) {
          frames.push({
            pos: { ...cur },
            hp,
            lineNo: act.lineNo,
            err: `Ligne ${act.lineNo} : l’ogre a encore ${hp} PV et bloque la case !`,
          });
          break;
        }
        cur = { x: nx, y: ny };
        frames.push({ pos: { ...cur }, hp, lineNo: act.lineNo });
      }
    }

    frames.forEach((f, idx) => {
      const tid = window.setTimeout(() => {
        setHeroPos(f.pos);
        setOgreHp(f.hp);
        setActiveLine(f.lineNo);

        if (f.err) {
          setOutput(f.err);
          setIsRunning(false);
          setActiveLine(null);
          return;
        }
        if (idx === frames.length - 1) {
          setIsRunning(false);
          setActiveLine(null);
          if (f.pos.x === level.gem.x && f.pos.y === level.gem.y) {
            setOutput('Victoire ! Ton code Python a vaincu le donjon et récupéré la gemme !');
            setSolved((prev) => {
              const next = prev.includes(lvIdx) ? prev : [...prev, lvIdx];
              onComplete();
              return next;
            });
          } else {
            setOutput('Script terminé sans erreur, mais le héros n’a pas encore atteint la gemme.');
          }
        }
      }, (idx + 1) * 320);
      timersRef.current.push(tid);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E7F0EB] rounded-lg">
          {DUNGEON_LEVELS.map((lv, idx) => (
            <button
              key={lv.title}
              type="button"
              onClick={() => selectLevel(idx)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                lvIdx === idx ? 'bg-white text-[#132620] font-semibold' : 'text-[#5A6E66]'
              }`}
            >
              {solved.includes(idx) ? '✓ ' : ''}
              Donjon {idx + 1}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-[#168061]">
          Moteur Python Live {activeLine ? `· Ligne ${activeLine}` : isCompleted ? '· Validé' : ''}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl border border-[#DCE8E2] bg-[#132620] p-4 flex flex-col items-center justify-center gap-3">
          <p className="text-xs font-semibold text-[#A8C9BA]">{level.title}</p>
          <div className="grid grid-cols-5 gap-1.5">
            {Array.from({ length: 15 }).map((_, i) => {
              const x = i % 5;
              const y = Math.floor(i / 5);
              const isWall = level.walls.includes(`${x},${y}`);
              const isHero = heroPos.x === x && heroPos.y === y;
              const isGem = level.gem.x === x && level.gem.y === y;
              const isOgre = ogreHp > 0 && level.ogre?.x === x && level.ogre?.y === y;
              return (
                <div
                  key={`${x}-${y}`}
                  className={`w-12 h-12 rounded-lg border flex flex-col items-center justify-center text-[11px] font-bold transition-all duration-200 ${
                    isWall
                      ? 'bg-[#0C1915] border-[#1F3A31] text-[#355A4D]'
                      : isHero
                      ? 'bg-[#168061] border-[#7DE0B8] text-white scale-105'
                      : isOgre
                      ? 'bg-[#991B1B] border-[#F87171] text-white'
                      : isGem
                      ? 'bg-[#B45309] border-[#FCD34D] text-[#FEF3C7]'
                      : 'bg-[#1D3930] border-[#2C5346]'
                  }`}
                >
                  {isHero ? 'Héros' : isOgre ? `Ogre ${ogreHp}♥` : isGem ? '◆' : isWall ? '▪' : ''}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[#DCE8E2] bg-white p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              'hero.moveRight()',
              'hero.moveDown()',
              'hero.moveUp()',
              'hero.attack("ogre")',
              'for i in range(3):\n  hero.moveRight()',
            ].map((cmd) => (
              <button
                key={cmd}
                type="button"
                disabled={isRunning}
                onClick={() =>
                  setCode((prev) => `${prev}${prev.endsWith('\n') || !prev ? '' : '\n'}${cmd}\n`)
                }
                className="px-2.5 py-1 text-[11px] font-mono bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-md text-[#132620] cursor-pointer"
              >
                + {cmd.split('\n')[0]}
              </button>
            ))}
          </div>

          <textarea
            aria-label="Éditeur Python CodeCombat"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full p-3 text-xs font-mono rounded-xl border border-[#DCE8E2] bg-[#132620] text-[#E6F4EE] focus:outline-none focus:ring-2 focus:ring-[#168061]"
          />

          <p className="text-xs text-[#2A3E36] bg-[#F8FBFA] border border-[#E2ECE7] rounded-lg p-3">
            {output}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isRunning}
              onClick={runPythonAnimated}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-50 rounded-lg cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isRunning ? 'Exécution Python...' : 'Lancer le code Python'}</span>
            </button>
            <button
              type="button"
              onClick={() => selectLevel(lvIdx)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5A6E66] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   6. ROBLOX STUDIO — VRAI MINI-OBBY PHYSIQUE 2D + MONITEUR CLIENT VS SERVEUR LUA
   ============================================================================ */

export function RobloxStudioPlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scriptMode, setScriptMode] = useState<'local' | 'server'>('local');
  const [doorPin, setDoorPin] = useState('7391');
  const [doorOpen, setDoorOpen] = useState(false);
  const [playerPin, setPlayerPin] = useState('');
  const [netLog, setNetLog] = useState<string[]>([
    '[Client] Déplace ton avatar Obby avec ← → et Espace (ou les boutons dessous).',
  ]);

  const keysRef = useRef({ left: false, right: false, jump: false });
  const doorOpenRef = useRef(false);
  const physRef = useRef({ x: 34, y: 120, vx: 0, vy: 0, grounded: false, won: false });

  useEffect(() => {
    doorOpenRef.current = doorOpen;
  }, [doorOpen]);

  // Keyboard controls for Obby character
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.key === 'ArrowLeft') keysRef.current.left = true;
      if (e.key === 'ArrowRight') keysRef.current.right = true;
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        keysRef.current.jump = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keysRef.current.left = false;
      if (e.key === 'ArrowRight') keysRef.current.right = false;
      if (e.key === ' ' || e.key === 'ArrowUp') keysRef.current.jump = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // 60fps Obby Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 520;
    const H = 190;
    const platforms = [
      { x: 10, y: 150, w: 110, h: 16 },
      { x: 155, y: 132, w: 95, h: 16 },
      { x: 285, y: 118, w: 225, h: 16 },
    ];
    const doorX = 370;

    let rafId = 0;
    const tick = () => {
      const p = physRef.current;
      const k = keysRef.current;

      p.vx = k.right ? 3.1 : k.left ? -3.1 : 0;
      if (k.jump && p.grounded) {
        p.vy = -8.2;
        p.grounded = false;
      }
      p.vy = Math.min(9, p.vy + 0.44);

      let nextX = Math.max(12, Math.min(W - 26, p.x + p.vx));
      // Laser Door collision when closed
      if (!doorOpenRef.current && p.x + 20 <= doorX && nextX + 20 > doorX && p.y > 40) {
        nextX = doorX - 20;
      }
      p.x = nextX;
      p.y += p.vy;
      p.grounded = false;

      // Platform landing
      for (const plat of platforms) {
        if (
          p.x + 18 > plat.x &&
          p.x < plat.x + plat.w &&
          p.y + 24 >= plat.y &&
          p.y + 24 <= plat.y + 14 &&
          p.vy >= 0
        ) {
          p.y = plat.y - 24;
          p.vy = 0;
          p.grounded = true;
        }
      }

      // Lava respawn
      if (p.y > H) {
        p.x = 34;
        p.y = 110;
        p.vy = 0;
      }

      // Draw Sky + Lava
      ctx.fillStyle = '#0F221C';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(0, H - 14, W, 14);

      // Draw Platforms
      platforms.forEach((plat) => {
        ctx.fillStyle = '#1D4D3E';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#7DE0B8';
        ctx.fillRect(plat.x, plat.y, plat.w, 3);
      });

      // Draw Laser Door
      ctx.fillStyle = doorOpenRef.current ? 'rgba(125,224,184,0.22)' : '#EF4444';
      ctx.fillRect(doorX, 46, 10, 72);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '10px monospace';
      ctx.fillText(doorOpenRef.current ? 'OPEN' : 'LOCK', doorX - 8, 40);

      // Draw Trophy
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(465, 100, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#132620';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('★', 460, 104);

      // Draw Roblox-style Blocky Avatar
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(p.x, p.y + 8, 18, 16);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(p.x + 3, p.y, 12, 9);

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const pushLog = (line: string) => setNetLog((prev) => [...prev.slice(-4), line]);

  const handleTestPin = () => {
    if (playerPin.trim() === doorPin.trim()) {
      setDoorOpen(true);
      pushLog(`[${scriptMode === 'server' ? 'Server' : 'Client'}] Code ${doorPin} accepté → Porte ouverte !`);
    } else {
      setDoorOpen(false);
      pushLog(`[${scriptMode === 'server' ? 'Server' : 'Client'}] Code refusé → Porte maintenue fermée.`);
    }
  };

  const handleSimulateExploit = () => {
    if (scriptMode === 'local') {
      setDoorOpen(true);
      physRef.current.x = 425;
      physRef.current.y = 92;
      pushLog('[EXPLOIT CLIENT] Un tricheur a forcé Door.CanCollide = false en LocalScript ! Porte piratée !');
    } else {
      setDoorOpen(false);
      physRef.current.x = 34;
      physRef.current.y = 110;
      pushLog('[SERVEUR] Exploit intercepté et bloqué (403) ! Tricheur renvoyé au Spawn.');
      onComplete();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Real Playable Obby Physics Canvas */}
      <div className="lg:col-span-7 space-y-3">
        <div className="rounded-xl overflow-hidden border border-[#DCE8E2] bg-[#0F221C]">
          <canvas ref={canvasRef} width={520} height={190} className="w-full h-auto block" />
        </div>

        {/* Touch/Mouse Obby Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onMouseDown={() => (keysRef.current.left = true)}
              onMouseUp={() => (keysRef.current.left = false)}
              onMouseLeave={() => (keysRef.current.left = false)}
              onTouchStart={() => (keysRef.current.left = true)}
              onTouchEnd={() => (keysRef.current.left = false)}
              className="px-3 py-2 text-xs font-semibold bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={() => (keysRef.current.right = true)}
              onMouseUp={() => (keysRef.current.right = false)}
              onMouseLeave={() => (keysRef.current.right = false)}
              onTouchStart={() => (keysRef.current.right = true)}
              onTouchEnd={() => (keysRef.current.right = false)}
              className="px-3 py-2 text-xs font-semibold bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-lg cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={() => (keysRef.current.jump = true)}
              onMouseUp={() => (keysRef.current.jump = false)}
              onMouseLeave={() => (keysRef.current.jump = false)}
              onTouchStart={() => (keysRef.current.jump = true)}
              onTouchEnd={() => (keysRef.current.jump = false)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold bg-[#E6F4EE] border border-[#B6D9CA] text-[#0F5C45] rounded-lg cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Sauter</span>
            </button>
          </div>
          <span className="text-[11px] text-[#5A6E66]">Clavier : ← → + Espace</span>
        </div>

        {/* Live Network Security Console */}
        <div className="rounded-xl bg-[#132620] text-[#CDEAE0] p-3 font-mono text-[11px] space-y-1">
          {netLog.map((line, idx) => (
            <p key={`${line}-${idx}`} className={line.includes('EXPLOIT') ? 'text-[#FCA5A5]' : 'text-[#7DE0B8]'}>
              {line}
            </p>
          ))}
        </div>
      </div>

      {/* Right: Lua Client vs Server Guard */}
      <div className="lg:col-span-5 rounded-xl border border-[#DCE8E2] bg-[#F8FBFA] p-4 flex flex-col justify-between space-y-3">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#132620]">Script Lua de la Porte</span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 font-semibold text-[#168061]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Sécurisé
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setScriptMode('local');
                setDoorOpen(false);
              }}
              className={`p-2.5 text-left text-xs rounded-lg border cursor-pointer ${
                scriptMode === 'local'
                  ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B] font-semibold'
                  : 'bg-white border-[#DCE8E2] text-[#5A6E66]'
              }`}
            >
              LocalScript (Client)
            </button>
            <button
              type="button"
              onClick={() => {
                setScriptMode('server');
                setDoorOpen(false);
              }}
              className={`p-2.5 text-left text-xs rounded-lg border cursor-pointer ${
                scriptMode === 'server'
                  ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45] font-semibold'
                  : 'bg-white border-[#DCE8E2] text-[#5A6E66]'
              }`}
            >
              ServerScript (Serveur)
            </button>
          </div>

          <pre className="p-2.5 rounded-lg bg-[#132620] text-[#CDEAE0] text-[10px] font-mono overflow-x-auto leading-relaxed">
{scriptMode === 'local'
  ? `-- StarterPlayerScripts/Door.lua (NON SÛR)
if input == "${doorPin}" then
  Door.CanCollide = false
end`
  : `-- ServerScriptService/DoorGuard.lua (SÛR)
Remote.OnServerEvent:Connect(function(p, pin)
  if pin == "${doorPin}" then open(p) end
end)`}
          </pre>

          <div className="flex gap-1.5">
            <input
              type="text"
              value={doorPin}
              onChange={(e) => setDoorPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 6) || '7391')}
              aria-label="Code secret de la porte"
              className="w-20 px-2 py-1.5 text-xs font-mono rounded-lg border border-[#DCE8E2] bg-white"
            />
            <input
              type="text"
              placeholder="Tester code..."
              value={playerPin}
              onChange={(e) => setPlayerPin(e.target.value.slice(0, 6))}
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#DCE8E2] bg-white"
            />
            <button
              type="button"
              onClick={handleTestPin}
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#DCE8E2] hover:bg-[#E6F4EE] rounded-lg cursor-pointer"
            >
              Ouvrir
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSimulateExploit}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl cursor-pointer"
        >
          {scriptMode === 'server' ? (
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          )}
          <span>Lancer l’attaque tricheur en direct</span>
        </button>
      </div>
    </div>
  );
}
