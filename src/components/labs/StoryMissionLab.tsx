import { useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ReadAloudButton } from '../ReadAloudButton';

interface StoryMissionLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface StoryChoice {
  label: string;
  isCorrect: boolean;
  feedback: string;
}

interface StoryChapter {
  number: number;
  title: string;
  scene: string;
  clueBox: string;
  choices: StoryChoice[];
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    number: 1,
    title: 'L’alerte devant le gymnase',
    scene:
      'Catastrophe avant le tournoi de foot ! Le robot farceur Bip-Bop a verrouillé la porte électronique du gymnase et envoie une pop-up clignotante sur la tablette de la classe.',
    clueBox: 'Message de Bip-Bop : « CLIQUE VITE sur http://ecole-gym-cadeau.xyz avant 30 secondes ! »',
    choices: [
      {
        label: 'Je clique vite sur le lien .xyz pour ne pas rater le match.',
        isCorrect: false,
        feedback:
          'Piège ! Bip-Bop utilise la panique (« avant 30 secondes ») et un faux site en .xyz sans cadenas HTTPS.',
      },
      {
        label: 'Je ferme la pop-up et j’ouvre le vrai favori https://ecole.fr/gymnase.',
        isCorrect: true,
        feedback:
          'Super réflexe ! On ignore les pop-ups urgentes et on passe toujours par l’adresse officielle en HTTPS.',
      },
    ],
  },
  {
    number: 2,
    title: 'Le mot codé sur le tableau',
    scene:
      'Sur la console officielle du gymnase, la serrure demande un mot secret. Bip-Bop a laissé une énigme codée avec un décalage de +1 lettre dans l’alphabet (César +1 : A devient B, B devient C…).',
    clueBox: 'Code affiché : C B M M P O   (recule chaque lettre de 1 rang : C → B, B → A…)',
    choices: [
      {
        label: 'BALLON',
        isCorrect: true,
        feedback:
          'Exactement ! C→B, B→A, M→L, M→L, P→O, O→N : tu viens de décoder BALLON comme un vrai cryptographe !',
      },
      {
        label: 'ROBOTS',
        isCorrect: false,
        feedback:
          'Presque ! Essaie de reculer chaque lettre d’un seul cran dans l’alphabet : avant C il y a B, avant B il y a A…',
      },
      {
        label: 'CAMION',
        isCorrect: false,
        feedback:
          'Regarde les deux lettres identiques au milieu (M M) : la lettre juste avant M dans l’alphabet est L !',
      },
    ],
  },
  {
    number: 3,
    title: 'L’appli clé un peu trop curieuse',
    scene:
      'Bien joué, la première serrure s’ouvre ! Pour libérer le cadenas Bluetooth de la porte, l’application « Clé du Gymnase » affiche une fenêtre de permissions.',
    clueBox: 'Permissions demandées : Bluetooth (serrure) · Contacts de toute l’école · Microphone',
    choices: [
      {
        label: 'J’autorise uniquement le Bluetooth et je bloque Contacts + Micro.',
        isCorrect: true,
        feedback:
          'Parfait ! La serrure n’a besoin que du Bluetooth. Tu appliques le principe du moindre privilège !',
      },
      {
        label: 'J’accepte tout pour aller plus vite.',
        isCorrect: false,
        feedback:
          'Danger ! Si tu acceptes Contacts et Micro, Bip-Bop peut écouter le gymnase et lire les numéros des familles.',
      },
    ],
  },
  {
    number: 4,
    title: 'Verrouiller le tableau des scores',
    scene:
      'Tu es dans le gymnase ! Tu découvres pourquoi Bip-Bop avait réussi à entrer : le mot de passe du tableau des scores était « 123456 ». Choisis un nouveau mot de passe invincible.',
    clueBox: 'Quel nouveau code choisis-tu pour protéger le tableau de l’école ?',
    choices: [
      {
        label: 'ecole2026',
        isCorrect: false,
        feedback:
          'Trop facile à deviner pour un robot : un mot lié à l’école + l’année actuelle est testé en premier !',
      },
      {
        label: '9-Girafes-Vertes-Jonglent!',
        isCorrect: true,
        feedback:
          'Imbattable ! Une phrase longue de 4 mots rigolos + chiffre + symbole bloque Bip-Bop pour des milliards d’années.',
      },
    ],
  },
  {
    number: 5,
    title: 'Le réflexe du Cyber-Explorateur',
    scene:
      'Le gymnase est sauvé et le tournoi de foot peut commencer ! Mais tu sais maintenant comment Bip-Bop s’était faufilé dans la tablette. Quelle est la dernière étape d’un hacker éthique ?',
    clueBox: 'Que fais-tu maintenant que la faille est trouvée ?',
    choices: [
      {
        label: 'Je garde le secret pour faire une blague à mon tour demain.',
        isCorrect: false,
        feedback:
          'Non ! Un cyber-explorateur n’utilise jamais une faille pour embêter les autres, même pour rire.',
      },
      {
        label: 'Je préviens la maîtresse et le directeur pour réparer la faille définitivement.',
        isCorrect: true,
        feedback:
          'Bravo Héros de l’École ! Signaler un problème de sécurité pour protéger tout le monde, c’est l’esprit Chapeau Blanc.',
      },
    ],
  },
];

export function StoryMissionLab({ isCompleted, onComplete }: StoryMissionLabProps) {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const chapter = STORY_CHAPTERS[chapterIdx];
  const selectedChoice =
    selectedChoiceIdx !== null ? chapter.choices[selectedChoiceIdx] : null;

  const handleSelectChoice = (idx: number) => {
    setSelectedChoiceIdx(idx);
    const choice = chapter.choices[idx];
    if (choice.isCorrect && chapterIdx === STORY_CHAPTERS.length - 1) {
      setFinished(true);
      if (!isCompleted) {
        onComplete();
      }
    }
  };

  const handleNextChapter = () => {
    setChapterIdx((prev) => Math.min(STORY_CHAPTERS.length - 1, prev + 1));
    setSelectedChoiceIdx(null);
  };

  const handleReplay = () => {
    setChapterIdx(0);
    setSelectedChoiceIdx(null);
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 18 · Histoire interactive en 5 chapitres
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Aventure : Mission « Sauve l’École ! »
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Tu es le héros de l’histoire ! Déjoue les 5 farces du robot Bip-Bop grâce à tes
            super-pouvoirs de cyber-détective pour rouvrir le gymnase.
          </p>
        </div>

        <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums shrink-0">
          Chapitre {chapter.number} / {STORY_CHAPTERS.length}
        </span>
      </div>

      {/* Chapter Progress Bar */}
      <div className="grid grid-cols-5 gap-2">
        {STORY_CHAPTERS.map((ch, idx) => {
          const done = idx < chapterIdx || finished;
          const current = idx === chapterIdx && !finished;
          return (
            <div
              key={ch.number}
              className={`h-2 rounded-full transition-colors ${
                done
                  ? 'bg-[#168061]'
                  : current
                  ? 'bg-[#6CC9A8]'
                  : 'bg-[#E6F0EB]'
              }`}
              aria-hidden="true"
            />
          );
        })}
      </div>

      {finished ? (
        <div className="rounded-2xl border border-[#B6D9CA] bg-[#E6F4EE]/70 p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#0F5C45]">
            <BookOpenCheck className="w-6 h-6 shrink-0" aria-hidden="true" />
            <h3 className="text-lg font-bold">Mission accomplie : le gymnase est sauvé !</h3>
          </div>
          <p className="text-sm text-[#132620] leading-relaxed">
            Tu as repoussé le lien piège, décodé <strong>BALLON</strong>, coupé les permissions
            espionnes, créé un mot de passe invincible et prévenu l’école comme un vrai hacker
            éthique. Toute la classe t’applaudit !
          </p>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F5C45] bg-white hover:bg-[#F3F7F5] border border-[#B6D9CA] rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rejouer l’aventure</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#168061]">
                Chapitre 0{chapter.number} · {chapter.title}
              </p>
              <p className="mt-2 text-sm text-[#132620] leading-relaxed">{chapter.scene}</p>
            </div>
            <ReadAloudButton
              compact
              label="Écouter"
              text={`Chapitre ${chapter.number}, ${chapter.title}. ${chapter.scene} ${chapter.clueBox}`}
            />
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#DCE8E2] font-mono text-xs text-[#132620] leading-relaxed">
            {chapter.clueBox}
          </div>

          <div className="space-y-2.5">
            {chapter.choices.map((choice, idx) => {
              const isPicked = selectedChoiceIdx === idx;
              return (
                <button
                  key={choice.label}
                  type="button"
                  onClick={() => handleSelectChoice(idx)}
                  className={`w-full p-4 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                    isPicked
                      ? choice.isCorrect
                        ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45] font-semibold'
                        : 'bg-[#FEF3F2] border-[#F04438] text-[#912018]'
                      : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#EDF5F1]'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>

          {selectedChoice && (
            <div
              className={`p-4 rounded-xl border text-xs leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                selectedChoice.isCorrect
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
              }`}
              role="status"
            >
              <div className="flex items-start gap-2">
                {selectedChoice.isCorrect ? (
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{selectedChoice.feedback}</span>
              </div>

              {selectedChoice.isCorrect && chapterIdx < STORY_CHAPTERS.length - 1 && (
                <button
                  type="button"
                  onClick={handleNextChapter}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <span>Chapitre suivant</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-xs font-semibold text-[#0F5C45] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Défi validé ! Tu as brillamment terminé l’aventure « Sauve l’École ! ».</span>
        </div>
      )}
    </div>
  );
}
