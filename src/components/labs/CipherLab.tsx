import { useState } from 'react';
import { Check, Lock, Unlock } from 'lucide-react';
import { CIPHER_MISSIONS } from '../../content/cyberData';

interface CipherLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function caesarShift(text: string, shift: number): string {
  const normalizedShift = ((shift % 26) + 26) % 26;
  return text
    .toUpperCase()
    .split('')
    .map((ch) => {
      const idx = ALPHABET.indexOf(ch);
      if (idx === -1) return ch;
      return ALPHABET[(idx + normalizedShift) % 26];
    })
    .join('');
}

export function CipherLab({ isCompleted, onComplete }: CipherLabProps) {
  const [missionIdx, setMissionIdx] = useState(0);
  const [shift, setShift] = useState(1);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [customMessage, setCustomMessage] = useState('SALUT PAPA');
  const [mode, setMode] = useState<'decode' | 'encode'>('decode');

  const mission = CIPHER_MISSIONS[missionIdx];
  const encryptedMessage = caesarShift(mission.plainText, mission.shift);
  const decodedAttempt = caesarShift(encryptedMessage, -shift);
  const isCurrentSolved = decodedAttempt === mission.plainText;

  const handleSliderChange = (nextShift: number) => {
    setShift(nextShift);
    if (mode === 'decode') {
      const candidate = caesarShift(encryptedMessage, -nextShift);
      if (candidate === mission.plainText && !solvedIds.includes(mission.id)) {
        const updated = [...solvedIds, mission.id];
        setSolvedIds(updated);
        if (updated.length === CIPHER_MISSIONS.length && !isCompleted) {
          onComplete();
        }
      }
    }
  };

  const handleSelectMission = (idx: number) => {
    setMissionIdx(idx);
    setShift(1);
  };

  const sampleLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Défi 3 : La Roue de César (Cryptographie)
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            La cryptographie sert à protéger les messages secrets. Fais glisser la clé de décalage
            pour déchiffrer les 3 messages interceptés ou inventer ton propre code.
          </p>
        </div>

        {/* Mode toggle */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('decode')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'decode' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Décoder ({solvedIds.length}/{CIPHER_MISSIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('encode')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'encode' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Créer un secret
          </button>
        </div>
      </div>

      {/* Interactive Shift Slider with explicit label, numeric value, and tick marks */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="caesar-shift-slider" className="text-sm font-semibold text-slate-900">
            Clé de décalage de l’alphabet
          </label>
          <span className="font-mono text-sm font-semibold text-[#168061] tabular-nums">
            Décalage : +{shift} {shift > 1 ? 'lettres' : 'lettre'}
          </span>
        </div>

        <input
          id="caesar-shift-slider"
          type="range"
          min={0}
          max={25}
          value={shift}
          onChange={(e) => handleSliderChange(Number(e.target.value))}
          className="w-full accent-[#168061] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
          <span>0</span>
          <span>5</span>
          <span>10</span>
          <span>15</span>
          <span>20</span>
          <span>25</span>
        </div>

        {/* Visual Letter Mapping Preview */}
        <div className="pt-2 border-t border-slate-200/80">
          <p className="text-xs text-slate-500 mb-2">Exemple de correspondance avec cette clé :</p>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono text-xs text-center">
            {sampleLetters.map((letter) => (
              <div key={letter} className="bg-white border border-slate-200 rounded-lg py-1.5">
                <div className="text-slate-500">{letter}</div>
                <div className="text-[10px] text-slate-400">↓</div>
                <div className="font-semibold text-[#168061]">{caesarShift(letter, shift)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {mode === 'decode' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {CIPHER_MISSIONS.map((item, idx) => {
              const solved = solvedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectMission(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    idx === missionIdx
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : solved
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {solved && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>Message {idx + 1}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Message chiffré intercepté</span>
              </div>
              <p className="mt-2 font-mono text-xl font-semibold tracking-wider text-slate-900">
                {encryptedMessage}
              </p>
              <p className="mt-2 text-xs text-slate-500">{mission.hint}</p>
            </div>

            <div
              className={`p-4 rounded-xl border transition-colors ${
                isCurrentSolved
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Traduction avec décalage -{shift}</span>
              </div>
              <p
                className={`mt-2 font-mono text-xl font-semibold tracking-wider ${
                  isCurrentSolved ? 'text-emerald-800' : 'text-slate-700'
                }`}
              >
                {decodedAttempt}
              </p>
              {isCurrentSolved ? (
                <p className="mt-2 text-xs font-semibold text-emerald-800 inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Message déchiffré ! Essaie le suivant.
                </p>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Continue de tourner la clé jusqu’à lire des mots en français.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label htmlFor="custom-cipher-input" className="block text-xs font-semibold text-slate-700">
              Écris ton propre message (sans accents) à faire deviner à tes parents
            </label>
            <input
              id="custom-cipher-input"
              type="text"
              maxLength={32}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="mt-2 w-full font-mono text-base uppercase px-4 py-3 rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
            />
          </div>
          <div className="p-4 rounded-xl bg-[#E6F4EE]/70 border border-[#B6D9CA]">
            <p className="text-xs font-semibold text-[#0F5C45]">
              Ton message codé (clé +{shift}) :
            </p>
            <p className="mt-1.5 font-mono text-xl font-semibold tracking-wider text-slate-900">
              {caesarShift(customMessage || 'BRAVO', shift)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
