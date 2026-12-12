import { useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  CheckCircle2,
  Code2,
  Eye,
  Globe,
  HelpCircle,
  Lock,
  Radio,
  Search,
  Send,
  ShieldCheck,
  Terminal,
  Wifi,
} from 'lucide-react';

interface PlatformPlayProps {
  onComplete: () => void;
  isCompleted: boolean;
}

/* ============================================================================
   7. PASSE TON HACK D'ABORD — DÉCODEUR RADIO CÉSAR LIVE, DEVTOOLS & PHOTO OSINT
   ============================================================================ */

function caesarShift(text: string, shift: number): string {
  return text.replace(/[A-Z]/g, (ch) => {
    const code = ch.charCodeAt(0) - 65;
    return String.fromCharCode(((code - shift + 26) % 26) + 65);
  });
}

const OSINT_CLUES = [
  { id: 'clock', label: 'Horloge de la tour', detail: 'Les aiguilles indiquent exactement 14H00.' },
  { id: 'sign', label: 'Plaque bleue', detail: '« PLACE BELLECOUR — 69002 » (code postal de LYON).' },
  { id: 'river', label: 'Panneau des quais', detail: 'Confluence du Rhône et de la Saône.' },
  { id: 'poster', label: 'Affiche du festival', detail: 'Format du code mission : PTH{VILLE-14H}.' },
];

export function PasseTonHackPlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const [activeTab, setActiveTab] = useState<'radio' | 'devtools' | 'osint'>('radio');
  const [solved, setSolved] = useState<string[]>([]);
  const [flagInput, setFlagInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Tool 1: Live Caesar radio frequency slider (ciphered with +5 -> WFI FW-GQJZ)
  const [shift, setShift] = useState(0);
  const rawRadio = 'RFXXFLJ WJHNX : UYM{WFI FW-GQJZ}'.replace('WFI FW', 'WFIFW');
  const decodedRadio = caesarShift('UYM{WFIFW-GQJZ}', shift);

  // Tool 2: Mini DevTools DOM Inspector
  const [devView, setDevView] = useState<'preview' | 'html'>('preview');
  const [commentOpen, setCommentOpen] = useState(false);

  // Tool 3: Clickable OSINT SVG Scene
  const [foundClues, setFoundClues] = useState<string[]>([]);

  const expectedByTab: Record<'radio' | 'devtools' | 'osint', { flag: string; hint: string }> = {
    radio: {
      flag: 'PTH{RADAR-BLEU}',
      hint: 'Glisse le curseur de décalage César jusqu’à +5 pour lire le message radio en clair !',
    },
    devtools: {
      flag: 'PTH{SOURCE-CLAIRE}',
      hint: 'Passe dans l’onglet « Inspecteur HTML » puis clique sur le commentaire caché <!-- ... --> !',
    },
    osint: {
      flag: 'PTH{LYON-14H}',
      hint: 'Clique les zones sur l’image (horloge + plaque 69002) → LYON à 14H = PTH{LYON-14H}.',
    },
  };

  const handleFlagSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = flagInput.trim().toUpperCase();
    const expected = expectedByTab[activeTab].flag;
    if (cleaned === expected) {
      setFeedback({ ok: true, text: `Flag ${expected} validé ! Enquête classée.` });
      setSolved((prev) => {
        const next = prev.includes(activeTab) ? prev : [...prev, activeTab];
        if (next.length >= 2) onComplete();
        return next;
      });
      setFlagInput('');
    } else {
      setFeedback({ ok: false, text: 'Flag incorrect. Utilise l’outil d’enquête à gauche pour le découvrir.' });
    }
  };

  const revealOsintClue = (id: string) => {
    setFoundClues((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E7F0EB] rounded-lg">
          {[
            { id: 'radio' as const, label: '1. Décodeur Radio' },
            { id: 'devtools' as const, label: '2. Inspecteur Web' },
            { id: 'osint' as const, label: '3. Loupe Photo OSINT' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFlagInput('');
                setShowHint(false);
                setFeedback(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                activeTab === tab.id ? 'bg-white text-[#132620] font-semibold' : 'text-[#5A6E66]'
              }`}
            >
              {solved.includes(tab.id) ? '✓ ' : ''}
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-[#168061] tabular-nums">
          {solved.length}/3 enquêtes {isCompleted ? '· Validé' : '(2 requises)'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Real Interactive Forensic Tool */}
        <div className="lg:col-span-7 rounded-xl border border-[#DCE8E2] bg-[#F8FBFA] p-5 space-y-4">
          {activeTab === 'radio' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#132620] inline-flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-[#168061]" aria-hidden="true" />
                  Récepteur Radio · Déchiffrement César en temps réel
                </h3>
                <span className="text-xs font-mono font-bold text-[#168061] tabular-nums">
                  Décalage : -{shift}
                </span>
              </div>

              <div className="rounded-xl bg-[#132620] text-[#E6F4EE] p-4 space-y-2 font-mono">
                <p className="text-[11px] text-[#7DE0B8]">Signal brut intercepté : {rawRadio}</p>
                <p className="text-lg font-bold tracking-wider text-white">{decodedRadio}</p>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#132620]">
                  Tourne la molette de décalage (0 à 25) jusqu’à lire un vrai mot français :
                </span>
                <input
                  type="range"
                  min={0}
                  max={25}
                  value={shift}
                  onChange={(e) => setShift(Number(e.target.value))}
                  className="w-full accent-[#168061] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#5A6E66]">
                  <span>0</span>
                  <span>5</span>
                  <span>13 (ROT13)</span>
                  <span>25</span>
                </div>
              </label>
            </div>
          )}

          {activeTab === 'devtools' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#132620]">Mini-Navigateur & DevTools</h3>
                <div className="inline-flex p-0.5 bg-[#E7F0EB] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setDevView('preview')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                      devView === 'preview' ? 'bg-white text-[#132620]' : 'text-[#5A6E66]'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    Page affichée
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevView('html')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                      devView === 'html' ? 'bg-white text-[#132620]' : 'text-[#5A6E66]'
                    }`}
                  >
                    <Code2 className="w-3 h-3" />
                    Inspecteur HTML
                  </button>
                </div>
              </div>

              {devView === 'preview' ? (
                <div className="rounded-xl bg-white border border-[#DCE8E2] p-5 text-center space-y-3">
                  <p className="text-xs font-mono text-[#5A6E66]">https://club-cyber.junior.fr/coffre</p>
                  <p className="text-base font-bold text-[#132620]">Bienvenue sur la page du Club !</p>
                  <p className="text-xs text-[#5A6E66]">
                    Rien de secret n’apparaît ici à l’écran… Ouvre l’onglet{' '}
                    <strong>Inspecteur HTML</strong> pour fouiller le code source !
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-[#132620] text-[#CDEAE0] p-4 font-mono text-xs space-y-1.5">
                  <p>&lt;section id=&quot;club-vault&quot;&gt;</p>
                  <p className="pl-4">&lt;h1&gt;Bienvenue sur la page du Club !&lt;/h1&gt;</p>
                  <button
                    type="button"
                    onClick={() => setCommentOpen((v) => !v)}
                    className="pl-4 text-left text-[#7DE0B8] hover:underline cursor-pointer block"
                  >
                    {commentOpen
                      ? '▼ <!-- TODO: retirer le flag caché PTH{SOURCE-CLAIRE} avant mise en ligne -->'
                      : '▶ <!-- Commentaire développeur masqué (cliquer pour déplier) -->'}
                  </button>
                  <p className="pl-4">&lt;p&gt;Page publique vérifiée.&lt;/p&gt;</p>
                  <p>&lt;/section&gt;</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'osint' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h3 className="text-sm font-bold text-[#132620]">
                  Photo OSINT cliquable · Clique les 4 zones avec la loupe
                </h3>
                <span className="font-mono text-[#168061] tabular-nums">
                  {foundClues.length}/4 indices
                </span>
              </div>

              {/* Interactive SVG City Square Photo */}
              <div className="relative rounded-xl border border-[#DCE8E2] bg-gradient-to-b from-[#DBEAFE] via-[#EFF6FF] to-[#E2ECE7] h-48 overflow-hidden">
                <svg viewBox="0 0 400 180" className="w-full h-full">
                  {/* Sky & buildings */}
                  <rect x="20" y="55" width="90" height="95" rx="4" fill="#CBD5E1" stroke="#64748B" />
                  <rect x="140" y="35" width="75" height="115" rx="4" fill="#E2E8F0" stroke="#475569" />
                  <rect x="245" y="65" width="130" height="85" rx="4" fill="#CBD5E1" stroke="#64748B" />
                  {/* River strip */}
                  <rect x="0" y="148" width="400" height="32" fill="#38BDF8" opacity="0.45" />

                  {/* Clickable Zone 1: Clock Tower (14H) */}
                  <g
                    onClick={() => revealOsintClue('clock')}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                  >
                    <circle cx="177" cy="68" r="20" fill="#FFFFFF" stroke="#168061" strokeWidth="2.5" />
                    <line x1="177" y1="68" x2="177" y2="54" stroke="#132620" strokeWidth="2.5" />
                    <line x1="177" y1="68" x2="189" y2="62" stroke="#132620" strokeWidth="2.5" />
                    <text x="177" y="100" textAnchor="middle" fontSize="9" fill="#0F5C45" fontWeight="bold">
                      Horloge
                    </text>
                  </g>

                  {/* Clickable Zone 2: Street Sign 69002 */}
                  <g
                    onClick={() => revealOsintClue('sign')}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                  >
                    <rect x="30" y="75" width="70" height="30" rx="4" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.5" />
                    <text x="65" y="88" textAnchor="middle" fontSize="7" fill="#FFFFFF" fontWeight="bold">
                      BELLECOUR
                    </text>
                    <text x="65" y="99" textAnchor="middle" fontSize="8" fill="#BFDBFE" fontFamily="monospace">
                      69002
                    </text>
                  </g>

                  {/* Clickable Zone 3: River Sign */}
                  <g
                    onClick={() => revealOsintClue('river')}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                  >
                    <rect x="260" y="128" width="105" height="22" rx="4" fill="#0F5C45" />
                    <text x="312" y="142" textAnchor="middle" fontSize="8" fill="#FFFFFF" fontWeight="bold">
                      Quais Rhône & Saône
                    </text>
                  </g>

                  {/* Clickable Zone 4: Mission Poster */}
                  <g
                    onClick={() => revealOsintClue('poster')}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                  >
                    <rect x="265" y="80" width="90" height="34" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
                    <text x="310" y="95" textAnchor="middle" fontSize="7.5" fill="#92400E" fontWeight="bold">
                      Code Mission :
                    </text>
                    <text x="310" y="106" textAnchor="middle" fontSize="7.5" fill="#92400E" fontFamily="monospace">
                      PTH&#123;VILLE-XXH&#125;
                    </text>
                  </g>
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {OSINT_CLUES.map((c) => {
                  const unlocked = foundClues.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => revealOsintClue(c.id)}
                      className={`text-left p-2.5 rounded-lg border text-[11px] cursor-pointer ${
                        unlocked
                          ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                          : 'bg-white border-[#DCE8E2] text-[#5A6E66]'
                      }`}
                    >
                      <p className="font-bold">{c.label}</p>
                      <p className="mt-0.5">{unlocked ? c.detail : 'Clique sur l’image pour inspecter'}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Flag Submission Desk */}
        <div className="lg:col-span-5 rounded-xl border border-[#DCE8E2] bg-white p-5 flex flex-col justify-between space-y-4">
          <form onSubmit={handleFlagSubmit} className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#132620]">Soumettre le flag découvert</span>
              <input
                type="text"
                placeholder="PTH{...}"
                value={flagInput}
                onChange={(e) => setFlagInput(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-mono rounded-lg border border-[#DCE8E2] bg-[#F8FBFA] text-[#132620]"
              />
            </label>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-lg cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Valider le flag</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#5A6E66] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-lg cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Indice</span>
              </button>
            </div>
          </form>

          {showHint && (
            <p className="text-xs text-[#9A5B13] bg-[#FFF7ED] border border-[#FCD9B6] rounded-lg p-3 leading-relaxed">
              {expectedByTab[activeTab].hint}
            </p>
          )}

          {feedback && (
            <p
              className={`text-xs font-medium p-3 rounded-lg border ${
                feedback.ok
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : 'bg-[#FFF7ED] border-[#FCD9B6] text-[#9A5B13]'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   8. PICOCTF (PICOGYM) — VRAI SYSTÈME DE FICHIERS LINUX VIRTUEL + SHELL COMPLET
   ============================================================================ */

const VIRTUAL_FS: Record<string, Record<string, string>> = {
  '/home/junior': {
    'readme.txt':
      'Bienvenue dans le vrai shell Linux virtuel picoGym !\nDossiers disponibles : vault/, logs/\nTape "help" pour voir toutes les commandes.',
    'secret.b64': 'cGljb0NURntiNHMzNjRfZDNjMGQzfQ==',
    'warm': 'BINAIRE: utilise ./warm -h pour afficher l’aide.',
  },
  '/home/junior/vault': {
    '.hidden_flag': 'Bravo détective Linux !\npicoCTF{f1ch13r_c4ch3}',
    'note.txt': 'Astuce : les fichiers cachés commencent par un point. Essaie "ls -la".',
  },
  '/home/junior/logs': {
    'server.log': [
      '[10:01] INFO user=alice login ok',
      '[10:04] WARN port scan blocked',
      '[10:09] INFO flag_backup=picoCTF{gr3p_ch4mp10n}',
      '[10:12] INFO heartbeat nominal',
    ].join('\n'),
  },
};

const PICO_MISSIONS = [
  {
    id: 'wave',
    title: 'Wave a Flag',
    category: 'General Skills',
    points: 100,
    prompt: 'Lance ./warm -h depuis /home/junior pour afficher le premier flag.',
    flag: 'picoCTF{b13nv3nu3_sh3ll}',
    quick: ['ls', './warm -h'],
  },
  {
    id: 'b64',
    title: 'Base64 Secret',
    category: 'Cryptography',
    points: 100,
    prompt: 'Décode le vrai fichier Base64 avec base64 -d secret.b64.',
    flag: 'picoCTF{b4s364_d3c0d3}',
    quick: ['cat secret.b64', 'base64 -d secret.b64'],
  },
  {
    id: 'vault',
    title: 'Hidden Vault',
    category: 'Forensics',
    points: 150,
    prompt: 'Entre dans le dossier vault (cd vault), liste les fichiers cachés (ls -la) puis lis .hidden_flag !',
    flag: 'picoCTF{f1ch13r_c4ch3}',
    quick: ['cd vault', 'ls -la', 'cat .hidden_flag'],
  },
  {
    id: 'grep',
    title: 'Log Hunter (grep)',
    category: 'Blue Team',
    points: 150,
    prompt: 'Va dans logs (cd /home/junior/logs) et filtre la ligne contenant picoCTF avec grep picoCTF server.log !',
    flag: 'picoCTF{gr3p_ch4mp10n}',
    quick: ['cd /home/junior/logs', 'grep picoCTF server.log'],
  },
];

export function PicoCtfPlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const [cwd, setCwd] = useState('/home/junior');
  const [activeId, setActiveId] = useState(PICO_MISSIONS[0].id);
  const [shellInput, setShellInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histCursor, setHistCursor] = useState<number>(-1);
  const [terminalLines, setTerminalLines] = useState<{ prompt: string; cmd: string; out: string }[]>([
    {
      prompt: 'junior@pico:~$',
      cmd: 'cat readme.txt',
      out: VIRTUAL_FS['/home/junior']['readme.txt'],
    },
  ]);
  const [flagInput, setFlagInput] = useState('');
  const [solved, setSolved] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const mission = PICO_MISSIONS.find((m) => m.id === activeId) ?? PICO_MISSIONS[0];

  const shortPrompt = `junior@pico:${cwd.replace('/home/junior', '~')}$`;

  const runShell = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setCmdHistory((prev) => [trimmed, ...prev].slice(0, 30));
    setHistCursor(-1);
    setShellInput('');

    if (trimmed === 'clear') {
      setTerminalLines([]);
      return;
    }

    const parts = trimmed.split(/\s+/);
    const bin = parts[0];
    const args = parts.slice(1);
    const dirFiles = VIRTUAL_FS[cwd] ?? {};
    let out = '';

    if (bin === 'help') {
      out =
        'Commandes Linux actives : pwd, whoami, ls, ls -la, cd <dossier>, cat <fichier>, grep <mot> <fichier>, base64 -d <fichier>, ./warm -h, echo <texte>, clear';
    } else if (bin === 'pwd') {
      out = cwd;
    } else if (bin === 'whoami') {
      out = 'junior (cyber-explorateur)';
    } else if (bin === 'echo') {
      out = args.join(' ');
    } else if (bin === 'ls') {
      const showHidden = args.some((a) => a.includes('a'));
      const subdirs =
        cwd === '/home/junior' ? ['vault/', 'logs/'] : [];
      const files = Object.keys(dirFiles).filter((f) => showHidden || !f.startsWith('.'));
      out = [...subdirs, ...files].join('   ') || '(dossier vide)';
    } else if (bin === 'cd') {
      const target = args[0] ?? '~';
      let nextDir = cwd;
      if (target === '~' || target === '/home/junior') nextDir = '/home/junior';
      else if (target === '..') nextDir = '/home/junior';
      else if (target.startsWith('/')) nextDir = target.replace(/\/$/, '');
      else nextDir = `${cwd}/${target.replace(/\/$/, '')}`;

      if (VIRTUAL_FS[nextDir]) {
        setCwd(nextDir);
        out = `Dossier actif : ${nextDir}`;
      } else {
        out = `cd: ${target}: Aucun dossier de ce nom`;
      }
    } else if (bin === 'cat') {
      const f = args[0];
      if (f && dirFiles[f]) out = dirFiles[f];
      else out = `cat: ${f ?? ''}: Fichier introuvable dans ${cwd}`;
    } else if (bin === 'base64' && args[0] === '-d' && args[1]) {
      const content = dirFiles[args[1]];
      if (!content) {
        out = `base64: ${args[1]}: Fichier introuvable`;
      } else {
        try {
          out = window.atob(content.trim());
        } catch {
          out = 'base64: entrée invalide';
        }
      }
    } else if (bin === 'grep' && args.length >= 2) {
      const needle = args[0];
      const fileName = args[1];
      const content = dirFiles[fileName];
      if (!content) {
        out = `grep: ${fileName}: Fichier introuvable`;
      } else {
        const hits = content.split('\n').filter((line) => line.includes(needle));
        out = hits.length > 0 ? hits.join('\n') : '(aucune ligne correspondante)';
      }
    } else if (bin === './warm' && args[0] === '-h') {
      out = cwd === '/home/junior'
        ? 'Oh, help? Here is your flag: picoCTF{b13nv3nu3_sh3ll}'
        : 'bash: ./warm introuvable ici (reviens avec cd ~)';
    } else {
      out = `bash: ${bin}: commande inconnue (tape "help")`;
    }

    setTerminalLines((prev) => [...prev.slice(-7), { prompt: shortPrompt, cmd: trimmed, out }]);
  };

  const handleShellKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      const next = Math.min(cmdHistory.length - 1, histCursor + 1);
      setHistCursor(next);
      setShellInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = histCursor - 1;
      if (next < 0) {
        setHistCursor(-1);
        setShellInput('');
      } else {
        setHistCursor(next);
        setShellInput(cmdHistory[next]);
      }
    }
  };

  const handleFlagSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (flagInput.trim() === mission.flag) {
      setMsg({ ok: true, text: `Flag accepté ! +${mission.points} pts picoGym !` });
      setSolved((prev) => {
        const next = prev.includes(mission.id) ? prev : [...prev, mission.id];
        if (next.length >= 2) onComplete();
        return next;
      });
      setFlagInput('');
    } else {
      setMsg({ ok: false, text: 'Flag incorrect : copie exactement le texte picoCTF{...} trouvé dans le shell.' });
    }
  };

  const score = PICO_MISSIONS.filter((m) => solved.includes(m.id)).reduce((s, m) => s + m.points, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PICO_MISSIONS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setActiveId(m.id);
              setMsg(null);
            }}
            className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
              m.id === activeId
                ? 'bg-[#E6F4EE] border-[#168061]'
                : 'bg-[#F8FBFA] border-[#E2ECE7] hover:border-[#B6D9CA]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-[#5A6E66] tabular-nums">
              <span>{m.category}</span>
              <span className="font-mono font-semibold text-[#168061]">
                {solved.includes(m.id) ? '✓ OK' : `${m.points} pts`}
              </span>
            </div>
            <p className="mt-1 text-xs font-bold text-[#132620]">{m.title}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Real Virtual Linux Terminal */}
        <div className="lg:col-span-7 rounded-xl border border-[#DCE8E2] bg-[#132620] text-[#E6F4EE] p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between text-xs border-b border-[#25463B] pb-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[#7DE0B8]">
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              {shortPrompt}
            </span>
            <span className="font-mono text-[11px] text-[#A8C9BA] tabular-nums">
              {score} pts {isCompleted ? '· Validé' : '(2 défis requis)'}
            </span>
          </div>

          <div className="space-y-2 font-mono text-xs min-h-44 max-h-56 overflow-y-auto pr-1">
            {terminalLines.map((line, idx) => (
              <div key={`${line.cmd}-${idx}`} className="space-y-0.5">
                <p className="text-[#7DE0B8]">
                  {line.prompt} {line.cmd}
                </p>
                <p className="text-[#E6F4EE] whitespace-pre-wrap pl-2">{line.out}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#25463B]">
            <div className="flex flex-wrap gap-1.5">
              {mission.quick.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runShell(cmd)}
                  className="px-2.5 py-1 text-[11px] font-mono bg-[#1D3930] hover:bg-[#168061] text-[#E6F4EE] rounded-md cursor-pointer"
                >
                  $ {cmd}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runShell(shellInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={shellInput}
                onChange={(e) => setShellInput(e.target.value)}
                onKeyDown={handleShellKey}
                placeholder="Commande Linux (ls, cd vault, grep, base64 -d, ↑/↓)..."
                className="flex-1 px-3 py-2 text-xs font-mono rounded-lg bg-[#0C1915] border border-[#2C5346] text-white"
              />
              <button
                type="submit"
                className="px-3.5 py-2 text-xs font-semibold bg-[#168061] hover:bg-[#11694F] text-white rounded-lg cursor-pointer"
              >
                Entrer
              </button>
            </form>
          </div>
        </div>

        {/* Mission Card */}
        <div className="lg:col-span-5 rounded-xl border border-[#DCE8E2] bg-[#F8FBFA] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#168061]">
              {mission.title} · {mission.points} pts
            </p>
            <p className="text-xs text-[#2A3E36] leading-relaxed">{mission.prompt}</p>
          </div>

          <form onSubmit={handleFlagSubmit} className="space-y-3">
            <input
              type="text"
              value={flagInput}
              onChange={(e) => setFlagInput(e.target.value)}
              placeholder="picoCTF{...}"
              className="w-full px-3 py-2.5 text-xs font-mono rounded-lg border border-[#DCE8E2] bg-white text-[#132620]"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-lg cursor-pointer"
            >
              Soumettre le flag picoCTF
            </button>
          </form>

          {msg && (
            <p
              className={`text-xs font-medium p-3 rounded-lg border ${
                msg.ok
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : 'bg-[#FFF7ED] border-[#FCD9B6] text-[#9A5B13]'
              }`}
            >
              {msg.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   9. TRYHACKME (PRE-SECURITY) — SIMULATEUR RÉSEAU LIVE (PAQUETS, HTTP, SNIFFER TLS)
   ============================================================================ */

export function TryHackMePlay({ onComplete, isCompleted }: PlatformPlayProps) {
  const [packetStage, setPacketStage] = useState<'idle' | 'dns' | 'router' | 'server'>('idle');
  const [snifferLog, setSnifferLog] = useState<string>(
    'En attente d’un paquet réseau... Clique sur un bouton ci-dessous pour observer le trafic en direct.'
  );
  const [httpRoute, setHttpRoute] = useState<'/accueil' | '/inconnu' | '/admin'>('/accueil');
  const [httpsOn, setHttpsOn] = useState(false);
  const [demoSecret, setDemoSecret] = useState('Dragon42!');

  const [t1, setT1] = useState('');
  const [t2, setT2] = useState('');
  const [t3, setT3] = useState('');
  const [doneTasks, setDoneTasks] = useState<number[]>([]);

  const completeTask = (n: number) => {
    setDoneTasks((prev) => {
      const next = prev.includes(n) ? prev : [...prev, n];
      if (next.length === 3) onComplete();
      return next;
    });
  };

  const animatePacket = (target: 'dns' | 'server', logText: string) => {
    setPacketStage('router');
    window.setTimeout(() => {
      setPacketStage(target);
      setSnifferLog(logText);
    }, 260);
  };

  const HTTP_RAW: Record<'/accueil' | '/inconnu' | '/admin', { status: string; body: string }> = {
    '/accueil': { status: 'HTTP/1.1 200 OK', body: '<h1>Bienvenue sur CyberAventure</h1>' },
    '/inconnu': { status: 'HTTP/1.1 404 Not Found', body: 'Erreur : page introuvable.' },
    '/admin': { status: 'HTTP/1.1 403 Forbidden', body: 'Accès refusé : compte admin requis.' },
  };

  const pct = Math.round((doneTasks.length / 3) * 100);

  return (
    <div className="space-y-4">
      {/* Live Animated Network Topology Visualizer */}
      <div className="rounded-xl bg-[#132620] text-[#E6F4EE] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-white inline-flex items-center gap-1.5">
            <Wifi className="w-4 h-4 text-[#7DE0B8]" aria-hidden="true" />
            Simulateur Réseau Live · Room Pre-Security
          </span>
          <span className="font-mono font-bold text-[#7DE0B8] tabular-nums">
            Progression : {pct}% {isCompleted ? '· Terminée' : ''}
          </span>
        </div>

        {/* 4 Live Network Nodes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-mono">
          {[
            { id: 'browser', label: 'Ton Navigateur', sub: '192.168.1.12', lit: packetStage !== 'idle' },
            { id: 'router', label: 'Routeur / Wi-Fi', sub: httpsOn ? 'Tunnel TLS' : 'En clair !', lit: packetStage === 'router' },
            { id: 'dns', label: 'Serveur DNS', sub: '8.8.8.8', lit: packetStage === 'dns' },
            { id: 'server', label: 'Serveur Web', sub: '93.184.216.34', lit: packetStage === 'server' },
          ].map((node) => (
            <div
              key={node.id}
              className={`p-2.5 rounded-lg border transition-all duration-200 ${
                node.lit
                  ? 'bg-[#168061] border-[#7DE0B8] text-white scale-[1.02]'
                  : 'bg-[#1D3930] border-[#2C5346] text-[#A8C9BA]'
              }`}
            >
              <p className="font-bold">{node.label}</p>
              <p className="text-[10px] opacity-80">{node.sub}</p>
            </div>
          ))}
        </div>

        {/* Live Packet Sniffer Capture Bar */}
        <div className="rounded-lg bg-[#0C1915] border border-[#25463B] p-3 font-mono text-[11px] text-[#7DE0B8] whitespace-pre-wrap">
          {snifferLog}
        </div>
      </div>

      {/* 3 Interactive Pre-Security Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Task 1: DNS */}
        <div className="rounded-xl border border-[#DCE8E2] bg-white p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#132620] inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#168061]" />
                Task 1 · Requête DNS
              </span>
              {doneTasks.includes(1) && <CheckCircle2 className="w-4 h-4 text-[#168061]" />}
            </div>
            <button
              type="button"
              onClick={() =>
                animatePacket(
                  'dns',
                  'QUERY A cyberaventure.fr → DNS 8.8.8.8\nRESPONSE: cyberaventure.fr IN A 93.184.216.34 (TTL 300s)'
                )
              }
              className="w-full py-2 px-3 text-xs font-mono bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-lg text-[#132620] cursor-pointer"
            >
              Envoyer paquet DNS →
            </button>
          </div>
          <div className="space-y-1.5 pt-2 border-t border-[#EDF3EF]">
            <p className="text-[11px] font-semibold text-[#132620]">IP renvoyée par 8.8.8.8 ?</p>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={t1}
                onChange={(e) => setT1(e.target.value)}
                placeholder="93.184.216.34"
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#DCE8E2]"
              />
              <button
                type="button"
                onClick={() => t1.trim() === '93.184.216.34' && completeTask(1)}
                className="px-3 py-1.5 text-xs font-semibold bg-[#168061] text-white rounded-lg cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>

        {/* Task 2: Raw HTTP Inspector */}
        <div className="rounded-xl border border-[#DCE8E2] bg-white p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#132620] inline-flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-[#0284C7]" />
                Task 2 · Requête HTTP brute
              </span>
              {doneTasks.includes(2) && <CheckCircle2 className="w-4 h-4 text-[#168061]" />}
            </div>
            <div className="flex flex-wrap gap-1">
              {(['/accueil', '/inconnu', '/admin'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setHttpRoute(r);
                    animatePacket(
                      'server',
                      `> GET ${r} HTTP/1.1\n< ${HTTP_RAW[r].status}\n  ${HTTP_RAW[r].body}`
                    );
                  }}
                  className={`px-2 py-1 text-[11px] font-mono rounded-md border cursor-pointer ${
                    httpRoute === r
                      ? 'bg-[#132620] text-[#7DE0B8] border-[#132620]'
                      : 'bg-[#F8FBFA] text-[#2A3E36] border-[#DCE8E2]'
                  }`}
                >
                  GET {r}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5 pt-2 border-t border-[#EDF3EF]">
            <p className="text-[11px] font-semibold text-[#132620]">Code HTTP reçu sur /admin ?</p>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={t2}
                onChange={(e) => setT2(e.target.value)}
                placeholder="403"
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#DCE8E2]"
              />
              <button
                type="button"
                onClick={() => t2.trim() === '403' && completeTask(2)}
                className="px-3 py-1.5 text-xs font-semibold bg-[#168061] text-white rounded-lg cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>

        {/* Task 3: Live Sniffer HTTP vs TLS/HTTPS */}
        <div className="rounded-xl border border-[#DCE8E2] bg-white p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#132620] inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#168061]" />
                Task 3 · Sniffer HTTP vs HTTPS
              </span>
              {doneTasks.includes(3) && <CheckCircle2 className="w-4 h-4 text-[#168061]" />}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={demoSecret}
                onChange={(e) => setDemoSecret(e.target.value.slice(0, 16))}
                aria-label="Mot de passe test envoyé sur le réseau"
                className="flex-1 min-w-0 px-2 py-1.5 text-xs font-mono rounded-lg border border-[#DCE8E2]"
              />
              <button
                type="button"
                onClick={() => setHttpsOn((v) => !v)}
                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                  httpsOn
                    ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45]'
                    : 'bg-[#FFF7ED] border-[#FCD9B6] text-[#9A5B13]'
                }`}
              >
                {httpsOn ? 'HTTPS ✓' : 'HTTP !'}
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                animatePacket(
                  'server',
                  httpsOn
                    ? `[TLS 1.3 Handshake OK] Paquet chiffré capturé sur le Wi-Fi :\n0x9f 0x8a 0x2c 0x7e 0x4b 0x11 0xd0 0xf3 (illisible par un espion !)`
                    : `[ALERTE SNIFFER HTTP] Mot de passe intercepté en CLAIR sur le Wi-Fi :\nPOST /login → password=${demoSecret}`
                )
              }
              className="w-full py-1.5 px-3 text-xs font-semibold bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-lg text-[#132620] cursor-pointer"
            >
              Envoyer & espionner le câble
            </button>
          </div>
          <div className="space-y-1.5 pt-2 border-t border-[#EDF3EF]">
            <p className="text-[11px] font-semibold text-[#132620]">Protocole chiffré activé ?</p>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={t3}
                onChange={(e) => setT3(e.target.value)}
                placeholder="HTTPS"
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#DCE8E2]"
              />
              <button
                type="button"
                onClick={() =>
                  (t3.trim().toUpperCase() === 'HTTPS' || t3.trim().toUpperCase() === 'TLS') &&
                  httpsOn &&
                  completeTask(3)
                }
                className="px-3 py-1.5 text-xs font-semibold bg-[#168061] text-white rounded-lg cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      </div>

      {doneTasks.length === 3 && (
        <div className="rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] p-4 flex items-center gap-2.5 text-xs font-semibold text-[#0F5C45]">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Room Pre-Security complétée à 100 % : DNS, HTTP 403 et chiffrement TLS/HTTPS maîtrisés !</span>
        </div>
      )}
    </div>
  );
}
