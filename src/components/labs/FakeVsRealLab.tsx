import { useState } from 'react';
import {
  Check,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

interface FakeVsRealLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface MediaCase {
  id: string;
  medium: string;
  headline: string;
  snippet: string;
  clues: { label: string; detail: string }[];
  isTrustworthy: boolean;
  verdictExplanation: string;
}

const MEDIA_CASES: MediaCase[] = [
  {
    id: 'fake-giveaway',
    medium: 'Commentaire sous une vidéo',
    headline: '« BRAVO TU AS GAGNÉ 10 000 ROBUX ! Clique vite ! »',
    snippet:
      'Posté par @Roblox_Officiel_Cadeau_99 : « Il reste 2 minutes pour réclamer ton pack légendaire, donne ton pseudo et ton mot de passe sur notre lien ! »',
    clues: [
      {
        label: 'Inspecter le compte',
        detail: 'Le compte a été créé hier, n’a aucune vidéo et n’a pas de badge officiel vérifié.',
      },
      {
        label: 'Vérifier la demande',
        detail: 'Il réclame ton mot de passe — un vrai concours ne demande JAMAIS ton mot de passe.',
      },
      {
        label: 'Observer le ton',
        detail: '« Il reste 2 minutes » sert à te faire paniquer pour que tu ne réfléchisses pas.',
      },
    ],
    isTrustworthy: false,
    verdictExplanation:
      'C’est une arnaque classique ! Les faux comptes dans les commentaires copient le logo d’un YouTubeur ou d’un jeu pour voler les comptes des enfants.',
  },
  {
    id: 'ai-photo',
    medium: 'Photo virale partagée en ligne',
    headline: '« INCROYABLE : un dinosaure robot géant marche dans Paris ! »',
    snippet:
      'Une photo spectaculaire montre des passants qui sourient devant un T-Rex métallique de 20 mètres près d’une boulangerie.',
    clues: [
      {
        label: 'Zoomer sur les mains',
        detail: 'L’enfant au premier plan a 6 doigts à la main gauche et sa montre fond dans sa manche.',
      },
      {
        label: 'Lire les panneaux',
        detail: 'L’enseigne derrière affiche des lettres bizarres illisibles (« B0ULGR£IE »).',
      },
      {
        label: 'Vérifier la source',
        detail: 'Aucun journal ni site d’actualités pour enfants (1jour1actu…) n’en parle.',
      },
    ],
    isTrustworthy: false,
    verdictExplanation:
      'Image truquée / générée par IA ! Les mains, les textes en arrière-plan et l’absence de source fiable sont d’excellents indices pour repérer une image fabriquée.',
  },
  {
    id: 'real-scratch',
    medium: 'Page officielle d’un site éducatif',
    headline: '« Défi créatif du mois sur Scratch : programme un jeu sur l’océan »',
    snippet:
      'Publié sur https://scratch.mit.edu : aucune donnée personnelle demandée, participation gratuite, date limite dans 3 semaines.',
    clues: [
      {
        label: 'Vérifier l’adresse',
        detail: 'Le domaine est bien scratch.mit.edu (le vrai site officiel du MIT en HTTPS).',
      },
      {
        label: 'Regarder ce qui est demandé',
        detail: 'On demande juste de créer un projet Scratch — aucun mot de passe ni carte bancaire.',
      },
      {
        label: 'Vérifier l’urgence',
        detail: 'Tu as 3 semaines : personne ne te presse ni ne te menace.',
      },
    ],
    isTrustworthy: true,
    verdictExplanation:
      'C’est fiable ! L’adresse est officielle, calme, transparente et ne te demande aucune information privée.',
  },
  {
    id: 'fake-voice',
    medium: 'Message vocal reçu sur un chat de jeu',
    headline: '« Salut c’est ton copain Léo, envoie-moi le code SMS de ta maman vite ! »',
    snippet:
      'Un compte inconnu t’envoie un audio très court qui ressemble un peu à la voix de ton ami, en demandant un code reçu par SMS.',
    clues: [
      {
        label: 'Écouter la voix',
        detail: 'La voix est un peu plate et coupée net : aujourd’hui une IA peut imiter une voix en quelques secondes.',
      },
      {
        label: 'Vérifier l’expéditeur',
        detail: 'Le message ne vient pas du vrai compte habituel de ton copain.',
      },
      {
        label: 'Tester une question secrète',
        detail: 'Quand tu demandes « Quel est le prénom de notre prof de sport ? », il change de sujet.',
      },
    ],
    isTrustworthy: false,
    verdictExplanation:
      'C’est une usurpation d’identité ! Ne transmets jamais un code SMS ou un mot de passe, même si une voix ou une photo ressemble à quelqu’un que tu connais.',
  },
  {
    id: 'fake-game-download',
    medium: 'Publicité clignotante sur un site',
    headline: '« TÉLÉCHARGE MINECRAFT 2 GRATUIT MAINTENANT ! »',
    snippet:
      'Un gros bouton vert clignote et propose de télécharger un fichier « Minecraft2_Gratuit.exe » sur un site nommé super-jeux-bonus.top.',
    clues: [
      {
        label: 'Vérifier le jeu',
        detail: 'Le studio officiel n’a pas sorti de « Minecraft 2 gratuit » à télécharger hors boutique officielle.',
      },
      {
        label: 'Regarder le fichier',
        detail: 'Un fichier .exe venant d’une pub peut installer un virus ou un programme espion.',
      },
      {
        label: 'Observer la boutique',
        detail: 'Les vrais jeux s’installent uniquement depuis les boutiques officielles avec un parent.',
      },
    ],
    isTrustworthy: false,
    verdictExplanation:
      'Piège ! Les faux téléchargements gratuits de jeux célèbres sont la ruse n°1 pour piéger les jeunes joueurs.',
  },
];

export function FakeVsRealLab({ isCompleted, onComplete }: FakeVsRealLabProps) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [inspectedClues, setInspectedClues] = useState<Record<string, number[]>>({});
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const current = MEDIA_CASES[caseIdx];
  const revealedForCurrent = inspectedClues[current.id] ?? [];
  const currentAnswer = answers[current.id];
  const hasAnswered = currentAnswer !== undefined;
  const isCurrentCorrect = currentAnswer === current.isTrustworthy;

  const score = MEDIA_CASES.filter((c) => answers[c.id] === c.isTrustworthy).length;

  const handleRevealClue = (clueIndex: number) => {
    setInspectedClues((prev) => {
      const existing = prev[current.id] ?? [];
      if (existing.includes(clueIndex)) return prev;
      return { ...prev, [current.id]: [...existing, clueIndex] };
    });
  };

  const handleVerdict = (trustworthyChoice: boolean) => {
    const next = { ...answers, [current.id]: trustworthyChoice };
    setAnswers(next);
    const nextScore = MEDIA_CASES.filter((c) => next[c.id] === c.isTrustworthy).length;
    if (nextScore >= 4 && !isCompleted) {
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 17 · Vrai ou Truqué ? (Loupe d’indices)
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Démasque les faux concours, fausses pubs et images truquées
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Utilise ta loupe sur les 3 indices de chaque dossier, puis tranche :{' '}
            <strong>Fiable</strong> ou <strong>Truqué / Piège</strong> ! Vise au moins{' '}
            <strong>4 bonnes réponses sur 5</strong>.
          </p>
        </div>
        <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums shrink-0">
          Score : {score} / {MEDIA_CASES.length}
        </span>
      </div>

      {/* Case navigation strip */}
      <div className="flex flex-wrap items-center gap-2">
        {MEDIA_CASES.map((item, idx) => {
          const answered = answers[item.id] !== undefined;
          const ok = answers[item.id] === item.isTrustworthy;
          const active = idx === caseIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCaseIdx(idx)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#168061] border-[#168061] text-white'
                  : answered && ok
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : 'bg-[#F7FAF8] border-[#DCE8E2] text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              <span>Dossier 0{idx + 1}</span>
              {answered && ok && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {/* Case Inspection Card */}
      <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#168061]">{current.medium}</p>
          <h3 className="mt-1 text-lg font-bold text-[#132620]">{current.headline}</h3>
          <p className="mt-2 text-sm text-[#2A3E36] leading-relaxed bg-white border border-[#E2ECE7] rounded-xl p-3.5">
            {current.snippet}
          </p>
        </div>

        {/* Magnifier Clues */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#132620] flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
            <span>Passe la loupe sur les 3 indices :</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {current.clues.map((clue, idx) => {
              const revealed = revealedForCurrent.includes(idx);
              return (
                <button
                  key={clue.label}
                  type="button"
                  onClick={() => handleRevealClue(idx)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    revealed
                      ? 'bg-white border-[#B6D9CA]'
                      : 'bg-[#EDF5F1] border-[#DCE8E2] hover:bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#0F5C45]">{clue.label}</p>
                  <p className="mt-1 text-xs text-[#2A3E36] leading-relaxed">
                    {revealed ? clue.detail : 'Clique pour examiner cet indice…'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Verdict Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2ECE7]">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleVerdict(true)}
              className={`px-4 py-2.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                currentAnswer === true
                  ? 'bg-[#168061] border-[#168061] text-white'
                  : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#E6F4EE]'
              }`}
            >
              C’est fiable
            </button>
            <button
              type="button"
              onClick={() => handleVerdict(false)}
              className={`px-4 py-2.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                currentAnswer === false
                  ? 'bg-[#B42318] border-[#B42318] text-white'
                  : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#FEF3F2]'
              }`}
            >
              C’est truqué / un piège
            </button>
          </div>

          {caseIdx < MEDIA_CASES.length - 1 && (
            <button
              type="button"
              onClick={() => setCaseIdx((prev) => prev + 1)}
              className="text-xs font-semibold text-[#168061] hover:text-[#0F5C45] cursor-pointer whitespace-nowrap"
            >
              Dossier suivant →
            </button>
          )}
        </div>

        {hasAnswered && (
          <div
            className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
              isCurrentCorrect
                ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
            }`}
            role="status"
          >
            {isCurrentCorrect ? (
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              <strong>{isCurrentCorrect ? 'Œil de détective ! ' : 'Attention : '}</strong>
              {current.verdictExplanation}
            </span>
          </div>
        )}
      </div>

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-xs font-semibold text-[#0F5C45] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Tu gardes ton esprit critique même face aux images IA, aux fausses voix et
            aux concours piégés.
          </span>
        </div>
      )}
    </div>
  );
}
