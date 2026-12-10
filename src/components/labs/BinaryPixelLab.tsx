import { useState } from 'react';
import { Check, Eraser, Grid3X3, Sparkles } from 'lucide-react';

interface BinaryPixelLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

const PRESETS: { id: string; label: string; rows: string[] }[] = [
  {
    id: 'shield',
    label: 'Bouclier',
    rows: [
      '00111100',
      '01111110',
      '01100110',
      '01100110',
      '01111110',
      '00111100',
      '00011000',
      '00000000',
    ],
  },
  {
    id: 'robot',
    label: 'Robot',
    rows: [
      '00011000',
      '01111110',
      '01011010',
      '01111110',
      '01000010',
      '00111100',
      '00100100',
      '01100110',
    ],
  },
  {
    id: 'heart',
    label: 'Cœur',
    rows: [
      '00000000',
      '01100110',
      '11111111',
      '11111111',
      '01111110',
      '00111100',
      '00011000',
      '00000000',
    ],
  },
];

// Decode challenge: a simple 8x8 Smiling Star / Key icon
const SECRET_PATTERN: string[] = [
  '00011000',
  '00111100',
  '01100110',
  '00111100',
  '00011000',
  '00011000',
  '00011100',
  '00011000',
];

function rowsToGrid(rows: string[]): number[][] {
  return rows.map((row) => row.split('').map((c) => (c === '1' ? 1 : 0)));
}

function emptyGrid(): number[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(0));
}

function textToBinary(input: string): { char: string; bits: string }[] {
  const clean = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .slice(0, 8);
  return clean.split('').map((char) => ({
    char: char === ' ' ? '␣' : char,
    bits: char.charCodeAt(0).toString(2).padStart(8, '0'),
  }));
}

export function BinaryPixelLab({ isCompleted, onComplete }: BinaryPixelLabProps) {
  const [tab, setTab] = useState<'draw' | 'decode' | 'name'>('draw');
  const [grid, setGrid] = useState<number[][]>(() => rowsToGrid(PRESETS[0].rows));
  const [decodeGrid, setDecodeGrid] = useState<number[][]>(() => {
    // Pre-fill first 5 rows so a 9-year-old only has to finish the last 3 rows!
    const g = emptyGrid();
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        g[r][c] = SECRET_PATTERN[r][c] === '1' ? 1 : 0;
      }
    }
    return g;
  });
  const [nameInput, setNameInput] = useState('CYBER');

  const toggleCell = (target: 'draw' | 'decode', r: number, c: number) => {
    if (target === 'draw') {
      setGrid((prev) =>
        prev.map((row, ri) =>
          ri === r ? row.map((cell, ci) => (ci === c ? (cell === 1 ? 0 : 1) : cell)) : row
        )
      );
      return;
    }

    setDecodeGrid((prev) => {
      const next = prev.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? (cell === 1 ? 0 : 1) : cell)) : row
      );
      const matchesAll = SECRET_PATTERN.every(
        (secretRow, ri) => next[ri].join('') === secretRow
      );
      if (matchesAll && !isCompleted) {
        onComplete();
      }
      return next;
    });
  };

  const decodeMatches = SECRET_PATTERN.every(
    (secretRow, ri) => decodeGrid[ri].join('') === secretRow
  );

  const binaryNameRows = textToBinary(nameInput);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 22 · Langage machine (0 et 1)
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Pixel Art &amp; Code Binaire (0 = éteint, 1 = allumé)
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Dans un ordinateur, chaque pixel d’une image et chaque lettre sont codés avec des{' '}
            <strong className="font-mono text-[#132620]">0</strong> et des{' '}
            <strong className="font-mono text-[#132620]">1</strong>. Dessine, décode l’objet secret
            ou traduis ton prénom !
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl shrink-0">
          {[
            { id: 'draw', label: 'Dessiner' },
            { id: 'decode', label: 'Défi Décodage' },
            { id: 'name', label: 'Mon prénom' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as 'draw' | 'decode' | 'name')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id
                  ? 'bg-white text-[#132620] shadow-xs'
                  : 'text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'draw' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setGrid(rowsToGrid(preset.rows))}
                    className="px-2.5 py-1 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-lg transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setGrid(emptyGrid())}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5A6E66] hover:text-[#132620] px-2 py-1 rounded-lg hover:bg-[#F3F7F5] cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Effacer</span>
              </button>
            </div>

            <div
              className="grid grid-cols-8 gap-1.5 p-3 rounded-2xl bg-[#F7FAF8] border border-[#DCE8E2] max-w-[300px]"
              role="grid"
              aria-label="Grille Pixel Art 8 sur 8"
            >
              {grid.map((row, r) =>
                row.map((cell, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => toggleCell('draw', r, c)}
                    aria-label={`Ligne ${r + 1}, colonne ${c + 1} : ${cell === 1 ? 'allumé 1' : 'éteint 0'}`}
                    className={`aspect-square rounded-md border text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                      cell === 1
                        ? 'bg-[#168061] border-[#0F5C45] text-white'
                        : 'bg-white border-[#DCE8E2] text-[#A2B6AE] hover:border-[#168061]'
                    }`}
                  >
                    {cell}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="md:col-span-6 rounded-2xl bg-[#132620] text-[#E6F4EE] p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#9CD9C1]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Grid3X3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mémoire de l’ordinateur (8 octets)</span>
              </span>
              <span className="font-mono tabular-nums">64 bits</span>
            </div>
            <div className="font-mono text-sm space-y-1 tracking-widest">
              {grid.map((row, r) => (
                <div key={r} className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#709688] tabular-nums">L{r + 1}</span>
                  <span>
                    {row.map((bit, c) => (
                      <span
                        key={c}
                        className={bit === 1 ? 'text-[#7DE0B8] font-bold' : 'text-[#4F6F64]'}
                      >
                        {bit}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#B8D7CB] pt-2 border-t border-[#223F35] leading-relaxed">
              Clique sur « Défi Décodage » ci-dessus pour révéler l’objet caché et valider cette
              mission !
            </p>
          </div>
        </div>
      )}

      {tab === 'decode' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-6 space-y-3">
            <p className="text-xs font-semibold text-[#168061]">
              Complète les lignes 6, 7 et 8 en allumant les cases où le code affiche un « 1 » !
            </p>
            <div
              className="grid grid-cols-8 gap-1.5 p-3 rounded-2xl bg-[#F7FAF8] border border-[#DCE8E2] max-w-[300px]"
              role="grid"
              aria-label="Grille de décodage binaire 8 sur 8"
            >
              {decodeGrid.map((row, r) =>
                row.map((cell, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => toggleCell('decode', r, c)}
                    aria-label={`Décodage ligne ${r + 1}, colonne ${c + 1}`}
                    className={`aspect-square rounded-md border text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                      cell === 1
                        ? 'bg-[#168061] border-[#0F5C45] text-white'
                        : 'bg-white border-[#DCE8E2] text-[#A2B6AE] hover:border-[#168061]'
                    }`}
                  >
                    {cell}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="md:col-span-6 space-y-3">
            <div className="rounded-2xl bg-[#132620] text-[#E6F4EE] p-5 space-y-2">
              <p className="text-xs font-semibold text-[#9CD9C1]">Code binaire secret à reproduire :</p>
              <div className="font-mono text-sm space-y-1.5 tracking-widest">
                {SECRET_PATTERN.map((targetRow, r) => {
                  const rowOk = decodeGrid[r].join('') === targetRow;
                  return (
                    <div key={r} className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#709688] tabular-nums">L{r + 1}</span>
                      <span className={rowOk ? 'text-[#7DE0B8] font-bold' : 'text-white'}>
                        {targetRow}
                      </span>
                      <span className="text-[11px] w-14 text-right">
                        {rowOk ? (
                          <span className="text-[#7DE0B8]">✓ OK</span>
                        ) : (
                          <span className="text-[#FDE047]">À faire</span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {decodeMatches && (
              <div
                role="status"
                className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] flex items-start gap-2.5 text-xs font-semibold text-[#0F5C45]"
              >
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Bravo ! Tu as décodé la <strong>Clé Secrète</strong> en binaire (0 et 1) — défi
                  validé !
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'name' && (
        <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-4">
          <div className="max-w-md">
            <label htmlFor="binary-name-input" className="block text-xs font-semibold text-[#132620]">
              Tape un prénom ou un mot secret (8 lettres max) :
            </label>
            <input
              id="binary-name-input"
              type="text"
              maxLength={8}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Ex. ROBOT"
              className="mt-1.5 w-full px-3.5 py-2 text-sm font-mono uppercase rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {binaryNameRows.map((item, i) => (
              <div
                key={`${item.char}-${i}`}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#E2ECE7] flex items-center justify-between gap-3"
              >
                <span className="font-display text-lg font-bold text-[#168061]">{item.char}</span>
                <span className="font-mono text-sm tracking-wider text-[#132620] tabular-nums">
                  {item.bits}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#5A6E66]">
            Chaque lettre correspond à 1 octet (8 bits en table ASCII). C’est comme ça que ton
            clavier envoie les lettres à l’écran !
          </p>
        </div>
      )}

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] flex items-center gap-2.5 text-xs font-semibold text-[#0F5C45]">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Défi validé ! Tu sais traduire une image et des lettres en code binaire.</span>
        </div>
      )}
    </div>
  );
}
