import { useState } from 'react';
import {
  ArrowRight,
  Ban,
  Check,
  MessageSquareWarning,
  MicOff,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { ReadAloudButton } from '../ReadAloudButton';

interface ChatModeratorLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface ChatCase {
  id: string;
  gameTitle: string;
  sender: string;
  message: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

const CHAT_CASES: ChatCase[] = [
  {
    id: 'mod-1',
    gameTitle: 'Arène Blocs 3D',
    sender: 'Inconnu_Dark99',
    message: 'Salut ! Si tu me dis le nom de ton école et ta ville, je t’offre l’épée en diamant !',
    options: [
      {
        id: 'give-city',
        label: 'Donner juste le nom de ma ville pour avoir l’épée',
        isCorrect: false,
        feedback:
          'Non ! On ne donne jamais sa ville, son école ni son adresse à un inconnu, même contre un objet rare.',
      },
      {
        id: 'block-report',
        label: 'Refuser, Bloquer / Signaler et prévenir un parent',
        isCorrect: true,
        feedback:
          'Exactement ! Bloquer, signaler et prévenir un parent est le réflexe de super-modérateur.',
      },
    ],
  },
  {
    id: 'mod-2',
    gameTitle: 'Course Fusée Online',
    sender: 'TurboTroll',
    message: 'Haha t’es trop nul tu sais même pas jouer, dégage du serveur !!',
    options: [
      {
        id: 'insult-back',
        label: 'Répondre par une insulte encore plus méchante',
        isCorrect: false,
        feedback:
          'Piège ! Répondre à la colère nourrit les moqueries et peut te faire sanctionner aussi.',
      },
      {
        id: 'mute-report',
        label: 'Ne pas répondre, Bloquer & Signaler le joueur',
        isCorrect: true,
        feedback:
          'Bravo ! En bloquant et signalant calmement, tu protèges ta partie et celle des autres joueurs.',
      },
    ],
  },
  {
    id: 'mod-3',
    gameTitle: 'Île aux Dragons',
    sender: 'Ami_Rapide_77',
    message: 'Viens sur mon autre appli de chat privé et allume ta caméra, on parlera sans tes parents !',
    options: [
      {
        id: 'go-private',
        label: 'Accepter d’aller sur une autre appli si c’est rapide',
        isCorrect: false,
        feedback:
          'Danger ! Ne quitte jamais le jeu pour discuter en privé et n’allume jamais la caméra avec un inconnu.',
      },
      {
        id: 'refuse-parent',
        label: 'Refuser aussitôt, bloquer et montrer l’écran à un parent',
        isCorrect: true,
        feedback:
          'Parfait ! Quand quelqu’un demande de cacher quelque chose aux parents, on en parle tout de suite à un parent.',
      },
    ],
  },
  {
    id: 'mod-4',
    gameTitle: 'Construction Royale',
    sender: 'CometeTortue',
    message: 'Super ta cabane en bois ! Tu veux qu’on construise un pont ensemble dans la partie ?',
    options: [
      {
        id: 'kind-play',
        label: 'Message sympa et normal : répondre « Oui merci ! » sans donner d’info privée',
        isCorrect: true,
        feedback:
          'Bien vu ! Un vrai joueur gentil parle uniquement du jeu et ne réclame aucune information personnelle.',
      },
      {
        id: 'report-kind',
        label: 'Signaler ce joueur alors qu’il est poli',
        isCorrect: false,
        feedback:
          'Regarde bien : ce message est respectueux et parle seulement du jeu, pas besoin de signaler !',
      },
    ],
  },
  {
    id: 'mod-5',
    gameTitle: 'Bataille de Robots',
    sender: 'Vocal_Inconnu',
    message: '(Chat vocal ouvert) Quelqu’un crie très fort dans son micro et dit des gros mots.',
    options: [
      {
        id: 'mute-mic',
        label: 'Couper le chat vocal (Mute) et signaler le compte',
        isCorrect: true,
        feedback:
          'Super réflexe ! Couper le micro/chat vocal te permet de jouer dans le calme immédiatement.',
      },
      {
        id: 'keep-listening',
        label: 'Laisser le son fort et crier aussi',
        isCorrect: false,
        feedback:
          'Inutile de subir du bruit ou des gros mots : le bouton Mute / Couper le vocal est fait pour ça !',
      },
    ],
  },
];

export function ChatModeratorLab({ isCompleted, onComplete }: ChatModeratorLabProps) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const current = CHAT_CASES[idx];
  const pickedId = answers[current.id] ?? null;
  const pickedOption = current.options.find((o) => o.id === pickedId) ?? null;

  const solvedCount = CHAT_CASES.filter((item) => {
    const p = answers[item.id];
    return item.options.find((o) => o.id === p)?.isCorrect;
  }).length;

  const handleChoose = (optId: string) => {
    const next = { ...answers, [current.id]: optId };
    setAnswers(next);

    const nextSolved = CHAT_CASES.filter((item) => {
      const p = next[item.id];
      return item.options.find((o) => o.id === p)?.isCorrect;
    }).length;
    if (nextSolved === CHAT_CASES.length && !isCompleted) {
      onComplete();
    }
  };

  const handleReset = () => {
    setIdx(0);
    setAnswers({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 23 · Bienveillance &amp; Sécurité en jeu en ligne
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            L’Écran du Super-Modérateur (Chat de jeu vidéo)
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Tu es le modérateur de la partie ! Choisis la bonne réaction face à ces 5 messages reçus
            dans un chat de jeu.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums">
            {solvedCount} / {CHAT_CASES.length} résolues
          </span>
          {Object.keys(answers).length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5A6E66] hover:text-[#132620] px-2.5 py-1.5 rounded-lg hover:bg-[#F3F7F5] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Rejouer</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Reflex Toolbar */}
      <div className="grid grid-cols-3 gap-2.5 text-xs">
        <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#E2ECE7] flex items-center gap-2">
          <Ban className="w-4 h-4 text-[#168061] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#132620]">Bloquer &amp; Signaler</span>
        </div>
        <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#E2ECE7] flex items-center gap-2">
          <MicOff className="w-4 h-4 text-[#168061] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#132620]">Couper le vocal</span>
        </div>
        <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#E2ECE7] flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#168061] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#132620]">Prévenir un parent</span>
        </div>
      </div>

      {/* Case Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {CHAT_CASES.map((item, i) => {
          const p = answers[item.id];
          const ok = item.options.find((o) => o.id === p)?.isCorrect;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                i === idx
                  ? 'bg-[#132620] border-[#132620] text-white'
                  : ok === true
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : ok === false
                  ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
                  : 'bg-white border-[#DCE8E2] text-[#5A6E66] hover:bg-[#F3F7F5]'
              }`}
            >
              Chat {i + 1}
              {ok === true ? ' · Juste' : ok === false ? ' · À revoir' : ''}
            </button>
          );
        })}
      </div>

      {/* Simulated Game Chat Window */}
      <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] overflow-hidden">
        <div className="px-4 py-2.5 bg-[#132620] text-[#E6F4EE] flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold">
            <MessageSquareWarning className="w-3.5 h-3.5 text-[#7DE0B8]" aria-hidden="true" />
            <span>Chat en direct · {current.gameTitle}</span>
          </span>
          <ReadAloudButton
            compact
            text={`Message de ${current.sender} dans ${current.gameTitle} : ${current.message}`}
          />
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-white border border-[#DCE8E2] p-4 space-y-1.5">
            <p className="text-xs font-mono font-semibold text-[#168061]">{current.sender}</p>
            <p className="text-sm font-medium text-[#132620] leading-relaxed">{current.message}</p>
          </div>

          <div className="space-y-2.5">
            {current.options.map((opt) => {
              const selected = pickedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChoose(opt.id)}
                  className={`w-full p-3.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                    selected && opt.isCorrect
                      ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45] font-semibold'
                      : selected && !opt.isCorrect
                      ? 'bg-[#FEF3F2] border-[#F04438] text-[#912018]'
                      : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#EDF5F1]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {pickedOption && (
            <div
              role="status"
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                pickedOption.isCorrect
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
              }`}
            >
              <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                {pickedOption.isCorrect ? (
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{pickedOption.feedback}</span>
              </div>

              {idx < CHAT_CASES.length - 1 && pickedOption.isCorrect && (
                <button
                  type="button"
                  onClick={() => setIdx((prev) => prev + 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  <span>Situation suivante</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] flex items-center gap-2.5 text-xs font-semibold text-[#0F5C45]">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Tu es officiellement Super-Modérateur de la bienveillance en ligne.
          </span>
        </div>
      )}
    </div>
  );
}
