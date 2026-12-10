import { Printer, Scissors } from 'lucide-react';
import { CYBER_BELTS, PRINTABLE_RIDDLE_CARDS } from '../content/extraContent';
import type { BeltId } from '../types/progress';

interface PrintableKitCardProps {
  explorerName?: string;
  earnedBelts: BeltId[];
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function CaesarWheelSvg({ radius, label }: { radius: number; label: string }) {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const textR = radius - 16;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-48 h-48 sm:w-52 sm:h-52"
        role="img"
        aria-label={label}
      >
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="#FFFFFF"
          stroke="#168061"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <circle
          cx={cx}
          cy={cy}
          r={radius - 32}
          fill="#F3F7F5"
          stroke="#B6D9CA"
          strokeWidth="1.5"
        />
        {LETTERS.map((letter, idx) => {
          const angleDeg = (idx * 360) / 26 - 90;
          const angleRad = (angleDeg * Math.PI) / 180;
          const x = cx + textR * Math.cos(angleRad);
          const y = cy + textR * Math.sin(angleRad);
          const lineAngleRad = (((idx - 0.5) * 360) / 26 - 90) * (Math.PI / 180);
          const x1 = cx + (radius - 32) * Math.cos(lineAngleRad);
          const y1 = cy + (radius - 32) * Math.sin(lineAngleRad);
          const x2 = cx + radius * Math.cos(lineAngleRad);
          const y2 = cy + radius * Math.sin(lineAngleRad);

          return (
            <g key={letter}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#DCE8E2" strokeWidth="1" />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11"
                fontWeight="700"
                fill="#132620"
                transform={`rotate(${angleDeg + 90} ${x} ${y})`}
              >
                {letter}
              </text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="5" fill="#168061" />
        <text
          x={cx}
          y={cy + 24}
          textAnchor="middle"
          fontSize="9"
          fontWeight="600"
          fill="#5A6E66"
        >
          {label}
        </text>
      </svg>
    </div>
  );
}

export function PrintableKitCard({ explorerName, earnedBelts }: PrintableKitCardProps) {
  const displayName = explorerName?.trim() || 'Cyber-Explorateur Junior';

  const handlePrintKit = () => {
    document.body.classList.add('printing-paper-kit');
    const cleanup = () => {
      document.body.classList.remove('printing-paper-kit');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    window.setTimeout(cleanup, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Control Banner (hidden during print) */}
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#168061]">
            Jeu de société hors écran · Planche A4 à découper
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Kit Papier CyberAventure (Roue de César + 8 Cartes-Énigmes)
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Imprimez cette planche sur une feuille A4 pour découper une vraie Roue de César à
            assembler avec une attache parisienne, 8 cartes de quiz pour la voiture et un
            mini-passeport tamponnable !
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrintKit}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-center"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>Imprimer le Kit Papier (A4)</span>
        </button>
      </div>

      {/* Printable A4 Sheet */}
      <div className="print-paper-kit bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-8 space-y-8">
        {/* Part 1: Paper Caesar Wheel Cutout */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2ECE7] pb-3">
            <div className="flex items-center gap-2">
              <Scissors className="w-4 h-4 text-[#168061]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#132620]">
                1. Roue de César papier (découper sur les pointillés + attache parisienne au centre)
              </h3>
            </div>
            <span className="text-xs text-[#5A6E66]">CyberAventure Junior</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center justify-items-center py-2">
            <CaesarWheelSvg radius={110} label="Grand disque (Texte clair)" />
            <CaesarWheelSvg radius={86} label="Petit disque (Message codé)" />
          </div>
        </div>

        {/* Part 2: 8 Cut-Out Riddle Cards */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E2ECE7] pb-3">
            <Scissors className="w-4 h-4 text-[#168061]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#132620]">
              2. 8 Cartes-Énigmes à découper (à piocher en voiture ou au goûter)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PRINTABLE_RIDDLE_CARDS.map((card) => (
              <div
                key={card.id}
                className="rounded-xl border-2 border-dashed border-[#B6D9CA] bg-[#FAFDFB] p-3.5 flex flex-col justify-between gap-3 min-h-[168px]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#168061] tabular-nums">
                    <span>Carte {card.number}</span>
                    <span>{card.theme}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#132620] leading-snug">
                    {card.question}
                  </p>
                </div>
                <p className="pt-2 border-t border-[#E2ECE7] text-[10px] text-[#5A6E66] leading-snug">
                  <strong>Réponse :</strong> {card.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Part 3: Mini Stampable Passport */}
        <div className="rounded-xl border-2 border-dashed border-[#168061]/50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#132620]">
              3. Mini-Passeport Ceintures Cyber · {displayName}
            </span>
            <span className="text-[#5A6E66]">Tamponne ou colorie chaque ceinture réussie !</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {CYBER_BELTS.map((belt) => {
              const done = earnedBelts.includes(belt.id);
              return (
                <div
                  key={belt.id}
                  className="rounded-lg border border-[#DCE8E2] p-2.5 text-center space-y-1.5 bg-white"
                >
                  <div
                    className="mx-auto h-3 w-12 rounded-sm border"
                    style={{ backgroundColor: belt.colorHex, borderColor: belt.borderHex }}
                    aria-hidden="true"
                  />
                  <p className="text-[11px] font-bold text-[#132620]">{belt.shortName}</p>
                  <p className="text-[10px] text-[#5A6E66]">{done ? '✓ Validée' : '○ À gagner'}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
