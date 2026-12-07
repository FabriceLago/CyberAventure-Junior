import { useState } from 'react';
import { Check, Terminal as TerminalIcon, CornerDownLeft, RotateCcw } from 'lucide-react';

interface TerminalLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

type FolderName = 'accueil' | 'jeux' | 'coffre';

interface LogEntry {
  id: number;
  command?: string;
  output: string[];
  tone?: 'normal' | 'success' | 'hint';
}

const VIRTUAL_FS: Record<FolderName, { folders: FolderName[]; files: Record<string, string[]> }> = {
  accueil: {
    folders: ['jeux', 'coffre'],
    files: {
      'bonjour.txt': [
        'Bienvenue jeune cyber-explorateur !',
        'Un code secret a été caché dans le dossier "coffre".',
        'Astuce : tape "cd coffre" puis "ls" pour voir ce qu’il contient.',
      ],
    },
  },
  jeux: {
    folders: [],
    files: {
      'liste.txt': [
        'Mes plateformes préférées :',
        '- Interland (Google)',
        '- Scratch & Code.org',
        '- CodeCombat & Roblox Studio',
      ],
    },
  },
  coffre: {
    folders: [],
    files: {
      'indice.txt': [
        'Bravo ! Tu viens d’utiliser un vrai terminal comme en cybersécurité.',
        'Code secret trouvé : BRAVO-LINUX-01',
      ],
    },
  },
};

export function TerminalLab({ isCompleted, onComplete }: TerminalLabProps) {
  const [cwd, setCwd] = useState<FolderName>('accueil');
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      output: [
        'Mini-Terminal CyberAventure prêt.',
        'Objectif : explore les dossiers pour lire le fichier secret dans "coffre".',
        'Tape "aide" ou clique sur une commande ci-dessous pour commencer.',
      ],
      tone: 'hint',
    },
  ]);

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts[1]?.toLowerCase() ?? '';

    if (cmd === 'clear') {
      setLogs([
        {
          id: Date.now(),
          output: ['Écran nettoyé. Tape "ls" pour voir où tu es.'],
          tone: 'hint',
        },
      ]);
      setInput('');
      return;
    }

    let output: string[] = [];
    let tone: LogEntry['tone'] = 'normal';

    if (cmd === 'aide' || cmd === 'help') {
      output = [
        'Commandes disponibles :',
        '  ls            -> Afficher les dossiers et fichiers ici',
        '  cd <dossier>  -> Entrer dans un dossier (ex: cd coffre, ou cd .. pour revenir)',
        '  cat <fichier> -> Lire le contenu d’un fichier (ex: cat bonjour.txt)',
        '  clear         -> Effacer l’écran',
      ];
      tone = 'hint';
    } else if (cmd === 'ls') {
      const current = VIRTUAL_FS[cwd];
      const folderList = current.folders.map((f) => `[dossier] ${f}/`);
      const fileList = Object.keys(current.files).map((f) => `[fichier] ${f}`);
      output = [
        `Contenu de /${cwd} :`,
        ...(folderList.length || fileList.length ? [...folderList, ...fileList] : ['(vide)']),
      ];
    } else if (cmd === 'cd') {
      if (!arg || arg === '..' || arg === '/' || arg === 'accueil') {
        setCwd('accueil');
        output = ['Retour dans le dossier /accueil.'];
      } else if (VIRTUAL_FS[cwd].folders.includes(arg as FolderName)) {
        setCwd(arg as FolderName);
        output = [`Tu es maintenant dans /${arg}. Tape "ls" pour regarder dedans !`];
      } else {
        output = [`Dossier "${arg}" introuvable ici. Tape "ls" pour voir les dossiers disponibles.`];
      }
    } else if (cmd === 'cat') {
      const currentFiles = VIRTUAL_FS[cwd].files;
      if (!arg) {
        output = ['Précise un fichier à lire, par exemple : cat bonjour.txt'];
      } else if (currentFiles[arg]) {
        output = currentFiles[arg];
        if (cwd === 'coffre' && arg === 'indice.txt') {
          tone = 'success';
          if (!isCompleted) {
            onComplete();
          }
        }
      } else {
        output = [`Fichier "${arg}" introuvable dans /${cwd}. Tape "ls" pour vérifier le nom.`];
      }
    } else {
      output = [
        `Commande "${cmd}" inconnue. Essaie : aide, ls, cd coffre, cat bonjour.txt ou clear.`,
      ];
    }

    setLogs((prev) => [
      ...prev.slice(-8),
      {
        id: Date.now() + Math.random(),
        command: `/${cwd} $ ${trimmed}`,
        output,
        tone,
      },
    ]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleReset = () => {
    setCwd('accueil');
    setInput('');
    setLogs([
      {
        id: Date.now(),
        output: [
          'Mini-Terminal réinitialisé dans /accueil.',
          'Tape "ls" pour voir les dossiers disponibles.',
        ],
        tone: 'hint',
      },
    ]);
  };

  const quickButtons =
    cwd === 'accueil'
      ? ['ls', 'cat bonjour.txt', 'cd coffre', 'aide']
      : cwd === 'coffre'
      ? ['ls', 'cat indice.txt', 'cd ..', 'clear']
      : ['ls', 'cat liste.txt', 'cd ..', 'clear'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Défi 7 : Le Mini-Terminal du cyber-détective
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Découvre les vraies commandes Linux utilisées plus tard sur TryHackMe ou HackTheBox.
            Explore les dossiers pour lire le fichier secret caché dans{' '}
            <span className="font-mono text-slate-900">coffre</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Réinitialiser</span>
        </button>
      </div>

      {/* Quick Command Helper Chips (interactive buttons for young typists) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Raccourcis cliquables :</span>
        {quickButtons.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runCommand(cmd)}
            className="font-mono text-xs font-medium px-2.5 py-1.5 rounded-lg bg-[#F3F7F5] hover:bg-[#E6F4EE] hover:text-[#0F5C45] border border-[#DCE8E2] text-[#132620] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Sandboxed Terminal Window */}
      <div className="rounded-xl overflow-hidden border border-slate-300 bg-slate-950 text-slate-100">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300 font-mono">
          <span className="inline-flex items-center gap-2">
            <TerminalIcon className="w-3.5 h-3.5 text-[#69C5A3]" aria-hidden="true" />
            <span>explorateur@cyberaventure:/{cwd}</span>
          </span>
          <span className="text-slate-400">5 commandes actives</span>
        </div>

        <div className="p-4 font-mono text-xs space-y-3 min-h-[210px] max-h-[270px] overflow-y-auto">
          {logs.map((entry) => (
            <div key={entry.id} className="space-y-1">
              {entry.command && <p className="text-[#8CE0BF] font-semibold">{entry.command}</p>}
              {entry.output.map((line, i) => (
                <p
                  key={`${entry.id}-${i}`}
                  className={
                    entry.tone === 'success'
                      ? 'text-emerald-300 font-semibold'
                      : entry.tone === 'hint'
                      ? 'text-slate-300'
                      : 'text-slate-100'
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="px-4 py-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
        >
          <span className="font-mono text-xs text-[#8CE0BF] shrink-0">/{cwd} $</span>
          <input
            type="text"
            aria-label="Commande du mini-terminal"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tape ls, cd coffre, cat indice.txt..."
            className="flex-1 bg-transparent font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Exécuter</span>
            <CornerDownLeft className="w-3 h-3" aria-hidden="true" />
          </button>
        </form>
      </div>

      {isCompleted && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2 font-semibold">
          <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>
            Mission réussie ! Tu sais déjà te déplacer dans des dossiers et lire un fichier au
            terminal.
          </span>
        </div>
      )}
    </div>
  );
}
