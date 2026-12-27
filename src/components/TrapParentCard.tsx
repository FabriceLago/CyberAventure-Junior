import { useState } from 'react';
import {
  Check,
  AlertTriangle,
  Sparkles,
  Lock,
  ArrowRight,
  RotateCcw,
  EyeOff,
  Trophy,
} from 'lucide-react';
import { playVictoryChime } from '../utils/kidAudio';

interface TrapParentCardProps {
  explorerName?: string;
  soundEnabled: boolean;
}

type Phase = 'build' | 'handoff' | 'play' | 'result';

const MESSAGE_PRESETS = [
  {
    id: 'robux',
    sender: 'Admin-Cadeaux99',
    text: 'Bravo ! Tu as gagné 5 000 pièces gratuites ! Envoie vite le mot de passe de ton compte avant 18h.',
    isTrap: true,
    clue: 'Demande de mot de passe + cadeau trop beau + urgence (« avant 18h »).',
  },
  {
    id: 'friend-urgent',
    sender: 'Inconnu-ProGamer',
    text: 'Salut c’est ton copain Léo j’ai perdu mon téléphone, clique sur ce lien bizarre pour m’aider vite !',
    isTrap: true,
    clue: 'Usurpation d’identité d’un ami + lien suspect + pression.',
  },
  {
    id: 'safe-school',
    sender: 'Bibliothèque Municipale',
    text: 'Rappel : ton livre « Les Robots » est à rapporter samedi à l’accueil. Aucun lien ni mot de passe demandé.',
    isTrap: false,
    clue: 'Message normal, aucune urgence ni demande de donnée secrète : c’était un bluff fiable !',
  },
];

const URL_BASES = [
  { id: 'scratch', name: 'Scratch', safeUrl: 'https://scratch.mit.edu/projects' },
  { id: 'roblox', name: 'Roblox', safeUrl: 'https://www.roblox.com/home' },
  { id: 'minecraft', name: 'Minecraft', safeUrl: 'https://www.minecraft.net/fr-fr' },
];

const URL_TRICKS = [
  {
    id: 'typo',
    label: 'Piège lettre remplacée (0 / 1)',
    isTrap: true,
    transform: (baseId: string) =>
      baseId === 'scratch'
        ? 'https://scr4tch-mit.xyz/cadeau'
        : baseId === 'roblox'
        ? 'https://www.r0bl0x-gratuit.net/login'
        : 'https://www.m1necraft-bonus.xyz/skins',
    reason: 'Le vrai nom du site a été remplacé par des chiffres et un faux domaine (.xyz / .net).',
  },
  {
    id: 'subdomain',
    label: 'Piège faux sous-domaine',
    isTrap: true,
    transform: (baseId: string) =>
      baseId === 'scratch'
        ? 'https://scratch.mit.edu.super-cadeau.xyz/vip'
        : baseId === 'roblox'
        ? 'https://roblox.com.promo-jeux.site/robux'
        : 'https://minecraft.net.pack-gratuit.click/dl',
    reason: 'Le vrai propriétaire est toujours juste avant le premier « / » : ici ce n’est pas le site officiel !',
  },
  {
    id: 'honest',
    label: 'Bluff : garder le VRAI lien sûr !',
    isTrap: false,
    transform: (baseId: string) =>
      URL_BASES.find((b) => b.id === baseId)?.safeUrl ?? 'https://scratch.mit.edu/projects',
    reason: 'C’était un vrai lien officiel en https:// ! Un bon détective reconnaît aussi les sites fiables.',
  },
];

function caesarShift(text: string, shift: number): string {
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z ]/g, '')
    .trim();

  return normalized
    .split('')
    .map((ch) => {
      if (ch === ' ') return ' ';
      const code = ch.charCodeAt(0) - 65;
      return String.fromCharCode(((code + shift) % 26) + 65);
    })
    .join('');
}

export function TrapParentCard({ explorerName, soundEnabled }: TrapParentCardProps) {
  const childLabel = explorerName?.trim() || 'L’enfant';

  const [phase, setPhase] = useState<Phase>('build');

  // Trap 1: Message
  const [msgPresetId, setMsgPresetId] = useState(MESSAGE_PRESETS[0].id);
  const [customSender, setCustomSender] = useState(MESSAGE_PRESETS[0].sender);
  const [customMsg, setCustomMsg] = useState(MESSAGE_PRESETS[0].text);
  const [msgIsTrap, setMsgIsTrap] = useState(true);

  // Trap 2: URL
  const [urlBaseId, setUrlBaseId] = useState(URL_BASES[1].id);
  const [urlTrickId, setUrlTrickId] = useState(URL_TRICKS[0].id);

  // Trap 3: Caesar secret
  const [secretWord, setSecretWord] = useState('DRAGON VERT');
  const [shift, setShift] = useState(3);

  // Parent Play State
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [parentMsgAnswer, setParentMsgAnswer] = useState<'trap' | 'safe' | null>(null);
  const [parentUrlAnswer, setParentUrlAnswer] = useState<'trap' | 'safe' | null>(null);
  const [parentCipherInput, setParentCipherInput] = useState('');
  const [parentCipherSubmitted, setParentCipherSubmitted] = useState(false);

  const selectedTrick = URL_TRICKS.find((t) => t.id === urlTrickId) ?? URL_TRICKS[0];
  const generatedUrl = selectedTrick.transform(urlBaseId);
  const cleanSecret =
    secretWord
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z ]/g, '')
      .trim() || 'CYBER HERO';
  const cipherText = caesarShift(cleanSecret, shift);

  const msgCorrect =
    parentMsgAnswer !== null && (parentMsgAnswer === 'trap') === msgIsTrap;
  const urlCorrect =
    parentUrlAnswer !== null && (parentUrlAnswer === 'trap') === selectedTrick.isTrap;
  const cleanParentGuess = parentCipherInput
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z ]/g, '')
    .trim();
  const cipherCorrect = parentCipherSubmitted && cleanParentGuess === cleanSecret;

  const parentScore = (msgCorrect ? 1 : 0) + (urlCorrect ? 1 : 0) + (cipherCorrect ? 1 : 0);

  const handlePickPreset = (preset: (typeof MESSAGE_PRESETS)[number]) => {
    setMsgPresetId(preset.id);
    setCustomSender(preset.sender);
    setCustomMsg(preset.text);
    setMsgIsTrap(preset.isTrap);
  };

  const handleStartHandoff = () => {
    setStep(1);
    setParentMsgAnswer(null);
    setParentUrlAnswer(null);
    setParentCipherInput('');
    setParentCipherSubmitted(false);
    setPhase('handoff');
  };

  const handleFinishCipher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentCipherInput.trim()) return;
    setParentCipherSubmitted(true);
    playVictoryChime(soundEnabled);
    setPhase('result');
  };

  const handleResetAll = () => {
    setPhase('build');
    setStep(1);
    setParentMsgAnswer(null);
    setParentUrlAnswer(null);
    setParentCipherInput('');
    setParentCipherSubmitted(false);
  };

  return (
    <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#168061]">
            Mode Créateur · Inversion des rôles en famille
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Atelier « Piège ton parent ! » (3 défis sur mesure)
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            {childLabel} prépare secrètement 3 pièges (un message, un lien et un code de César),
            puis passe l’écran au parent pour voir s’il réussit à les déjouer !
          </p>
        </div>

        {phase !== 'build' && (
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5A6E66] hover:text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nouveau piège</span>
          </button>
        )}
      </div>

      {phase === 'build' && (
        <div className="space-y-6">
          <div className="p-3.5 rounded-xl bg-[#E6F4EE]/70 border border-[#B6D9CA] text-xs text-[#0F5C45] flex items-center gap-2">
            <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Chut !</strong> Papa ou Maman ne regarde pas l’écran pendant que {childLabel}{' '}
              fabrique ses 3 pièges.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Trap 1 Builder */}
            <div className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-3.5">
              <p className="text-xs font-semibold text-[#168061]">01. Le message suspect (ou fiable)</p>
              <div className="flex flex-wrap gap-1.5">
                {MESSAGE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePickPreset(p)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      msgPresetId === p.id
                        ? 'bg-[#168061] border-[#168061] text-white'
                        : 'bg-white border-[#DCE8E2] text-[#2A3E36] hover:border-[#168061]'
                    }`}
                  >
                    {p.id === 'robux' ? 'Faux cadeau' : p.id === 'friend-urgent' ? 'Faux copain' : 'Bluff fiable'}
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor="trap-sender" className="block text-xs font-semibold text-[#132620]">
                  Expéditeur affiché
                </label>
                <input
                  id="trap-sender"
                  type="text"
                  maxLength={32}
                  value={customSender}
                  onChange={(e) => setCustomSender(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-xs rounded-lg border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                />
              </div>
              <div>
                <label htmlFor="trap-msg" className="block text-xs font-semibold text-[#132620]">
                  Texte du message
                </label>
                <textarea
                  id="trap-msg"
                  rows={3}
                  maxLength={180}
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-xs rounded-lg border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#5A6E66]">Verdict réel :</span>
                <div className="inline-flex p-0.5 bg-white border border-[#DCE8E2] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setMsgIsTrap(true)}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      msgIsTrap ? 'bg-[#B54708] text-white' : 'text-[#5A6E66]'
                    }`}
                  >
                    Piège
                  </button>
                  <button
                    type="button"
                    onClick={() => setMsgIsTrap(false)}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      !msgIsTrap ? 'bg-[#168061] text-white' : 'text-[#5A6E66]'
                    }`}
                  >
                    Fiable
                  </button>
                </div>
              </div>
            </div>

            {/* Trap 2 Builder */}
            <div className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-3.5">
              <p className="text-xs font-semibold text-[#168061]">02. L’adresse web piégée</p>
              <div>
                <p className="text-xs font-semibold text-[#132620] mb-1.5">Site à imiter</p>
                <div className="flex flex-wrap gap-1.5">
                  {URL_BASES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setUrlBaseId(b.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        urlBaseId === b.id
                          ? 'bg-[#168061] border-[#168061] text-white'
                          : 'bg-white border-[#DCE8E2] text-[#2A3E36]'
                      }`}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#132620]">Ruse choisie</p>
                {URL_TRICKS.map((trick) => (
                  <button
                    key={trick.id}
                    type="button"
                    onClick={() => setUrlTrickId(trick.id)}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg border transition-colors cursor-pointer ${
                      urlTrickId === trick.id
                        ? 'bg-white border-[#168061] font-semibold text-[#132620]'
                        : 'bg-white/70 border-[#DCE8E2] text-[#5A6E66]'
                    }`}
                  >
                    {trick.label}
                  </button>
                ))}
              </div>

              <div className="p-2.5 rounded-lg bg-[#132620] text-[#E6F4EE] font-mono text-[11px] break-all">
                {generatedUrl}
              </div>
            </div>

            {/* Trap 3 Builder */}
            <div className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-3.5">
              <p className="text-xs font-semibold text-[#168061]">03. Ton code secret de César</p>
              <div>
                <label htmlFor="trap-secret" className="block text-xs font-semibold text-[#132620]">
                  Mot secret à faire deviner (lettres A–Z)
                </label>
                <input
                  id="trap-secret"
                  type="text"
                  maxLength={20}
                  value={secretWord}
                  onChange={(e) => setSecretWord(e.target.value)}
                  placeholder="Ex. DRAGON VERT"
                  className="mt-1 w-full px-3 py-2 font-mono text-xs uppercase rounded-lg border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#132620]">
                  <label htmlFor="trap-shift">Décalage de la roue</label>
                  <span className="font-mono text-[#168061] tabular-nums">+{shift} lettres</span>
                </div>
                <input
                  id="trap-shift"
                  type="range"
                  min={1}
                  max={5}
                  value={shift}
                  onChange={(e) => setShift(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#168061] cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-lg bg-white border border-[#DCE8E2] space-y-1">
                <p className="text-[11px] text-[#5A6E66]">Message chiffré que verra le parent :</p>
                <p className="font-mono text-sm font-bold tracking-wider text-[#168061]">
                  {cipherText}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleStartHandoff}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Cacher mes réponses &amp; passer au parent</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {phase === 'handoff' && (
        <div className="p-8 rounded-2xl bg-[#F3F7F5] border border-[#DCE8E2] text-center space-y-4">
          <p className="text-xs font-semibold text-[#168061]">Passage de relais</p>
          <h3 className="text-2xl font-bold text-[#132620]">
            Passe l’écran à Papa ou Maman !
          </h3>
          <p className="text-sm text-[#5A6E66] max-w-md mx-auto">
            {childLabel} a préparé 3 épreuves secrètes. Parent, réussiras-tu un sans-faute (3 / 3)
            sans tomber dans ses pièges ?
          </p>
          <button
            type="button"
            onClick={() => setPhase('play')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Je suis le parent, c’est parti !</span>
          </button>
        </div>
      )}

      {phase === 'play' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-xs text-[#5A6E66] tabular-nums">
            <span className="font-semibold text-[#168061]">
              Épreuve parent {step} / 3
            </span>
            <span>Créée par {childLabel}</span>
          </div>

          {step === 1 && (
            <div className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-4">
              <p className="text-xs font-semibold text-[#132620]">
                1. Ce message reçu sur le téléphone est-il un piège ou fiable ?
              </p>
              <div className="p-4 rounded-xl bg-white border border-[#E2ECE7] space-y-1.5">
                <p className="text-xs font-semibold text-[#5A6E66]">
                  De : <strong className="text-[#132620]">{customSender || 'Inconnu'}</strong>
                </p>
                <p className="text-sm text-[#132620] leading-relaxed">
                  {customMsg || MESSAGE_PRESETS[0].text}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setParentMsgAnswer('trap');
                    setStep(2);
                  }}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#B54708] hover:bg-[#93370D] rounded-xl transition-colors cursor-pointer"
                >
                  C’est un piège !
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setParentMsgAnswer('safe');
                    setStep(2);
                  }}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer"
                >
                  Message fiable
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-4">
              <p className="text-xs font-semibold text-[#132620]">
                2. Cette adresse web mène-t-elle vers le vrai site officiel ?
              </p>
              <div className="p-4 rounded-xl bg-[#132620] text-[#E6F4EE] font-mono text-sm break-all">
                {generatedUrl}
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setParentUrlAnswer('trap');
                    setStep(3);
                  }}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#B54708] hover:bg-[#93370D] rounded-xl transition-colors cursor-pointer"
                >
                  Faux lien piégé !
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setParentUrlAnswer('safe');
                    setStep(3);
                  }}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer"
                >
                  Vrai lien officiel
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form
              onSubmit={handleFinishCipher}
              className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-4"
            >
              <p className="text-xs font-semibold text-[#132620]">
                3. Décode le mot secret de {childLabel} (chaque lettre a été avancée de +{shift}{' '}
                dans l’alphabet — recule de -{shift} !) :
              </p>
              <div className="p-4 rounded-xl bg-white border border-[#E2ECE7] text-center">
                <p className="font-mono text-2xl font-bold tracking-widest text-[#168061]">
                  {cipherText}
                </p>
                <p className="mt-1 text-xs text-[#5A6E66]">
                  Indice : {caesarShift('A', shift)} devient A · {caesarShift('E', shift)} devient E
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <input
                  type="text"
                  value={parentCipherInput}
                  onChange={(e) => setParentCipherInput(e.target.value)}
                  placeholder="Écris le mot décodé…"
                  aria-label="Mot décodé par le parent"
                  className="flex-1 px-3.5 py-2.5 font-mono text-sm uppercase rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Valider ma réponse
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {phase === 'result' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-[#E6F4EE] border border-[#B6D9CA] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-[#168061] text-white flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#0F5C45] tabular-nums">
                  Score du parent : {parentScore} / 3
                </p>
                <h3 className="text-lg font-bold text-[#132620]">
                  {parentScore === 3
                    ? 'Parent Cyber-Invincible ! Tous les pièges ont été déjoués !'
                    : `Bien joué ${childLabel} ! Tu as réussi à piéger ton parent sur ${3 - parentScore} épreuve(s) !`}
                </h3>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {[
              {
                title: '1. Message',
                ok: msgCorrect,
                detail: msgIsTrap ? 'C’était bien un piège.' : 'C’était un bluff fiable !',
              },
              {
                title: '2. Lien URL',
                ok: urlCorrect,
                detail: selectedTrick.reason,
              },
              {
                title: '3. Code César',
                ok: cipherCorrect,
                detail: `Le mot secret était « ${cleanSecret} » (décalage +${shift}).`,
              },
            ].map((item) => (
              <div
                key={item.title}
                className={`p-4 rounded-xl border space-y-1 ${
                  item.ok
                    ? 'bg-[#F7FAF8] border-[#B6D9CA]'
                    : 'bg-[#FEF3F2] border-[#FECDCA]'
                }`}
              >
                <p className="font-semibold text-[#132620] flex items-center gap-1.5">
                  {item.ok ? (
                    <Check className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-[#B42318]" aria-hidden="true" />
                  )}
                  <span>
                    {item.title} · {item.ok ? 'Déjoué' : 'Piégé !'}
                  </span>
                </p>
                <p className="text-[#5A6E66] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
