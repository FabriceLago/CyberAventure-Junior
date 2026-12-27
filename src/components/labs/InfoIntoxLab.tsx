import { useState } from 'react';
import {
  Check,
  AlertTriangle,
  Search,
  UserCheck,
  Link2,
  Clock,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';

interface InfoIntoxLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface InfoCase {
  id: string;
  channel: string;
  headline: string;
  body: string;
  clueWho: string;
  clueWhere: string;
  clueUrgency: string;
  verdict: 'info' | 'intox';
  explanation: string;
  bestReflex: string;
}

const INFO_CASES: InfoCase[] = [
  {
    id: 'rumor-chain',
    channel: 'Message transféré sur un groupe',
    headline: 'URGENT : Minecraft devient payant à 50 € par mois dès minuit !',
    body: '« Envoie ce message à 10 copains avant 20h sinon ton compte sera effacé demain matin ! C’est le cousin d’un modérateur qui l’a dit ! »',
    clueWho: 'Auteur inconnu (« le cousin d’un modérateur »), aucune annonce sur le site officiel minecraft.net.',
    clueWhere: 'Aucun lien officiel, uniquement une chaîne à transférer à 10 personnes.',
    clueUrgency: 'Pression forte (« avant 20h », « compte effacé ») pour empêcher de réfléchir.',
    verdict: 'intox',
    explanation:
      'C’est une chaîne de rumeur (canular). Un vrai éditeur n’efface jamais un compte parce que tu n’as pas transféré un message.',
    bestReflex: 'Ne pas transférer et vérifier sur le site officiel avec un parent.',
  },
  {
    id: 'promo-console',
    channel: 'Annonce sur une vidéo en ligne',
    headline: 'Console neuve à 19 € au lieu de 300 € — Offre spéciale enfants !',
    body: '« Il ne reste que 2 exemplaires ! Clique vite sur super-promo-cadeau99.xyz et entre la carte bancaire de tes parents ! »',
    clueWho: 'Boutique créée hier, aucun nom d’entreprise ni adresse postale réelle.',
    clueWhere: 'Le lien mène vers super-promo-cadeau99.xyz et non vers un magasin officiel connu.',
    clueUrgency: 'Compte à rebours stressant (« plus que 2 exemplaires ») + prix impossible.',
    verdict: 'intox',
    explanation:
      'Quand une promo semble trop belle pour être vraie avec un compte à rebours, c’est presque toujours une arnaque pour voler la carte bancaire.',
    bestReflex: 'Fermer la pub et ne jamais cliquer sur des prix impossibles.',
  },
  {
    id: 'library-workshop',
    channel: 'Site de la médiathèque municipale',
    headline: 'Atelier gratuit d’initiation à Scratch mercredi à 14h',
    body: '« La médiathèque de la ville propose un atelier pour les 8–11 ans. Inscription sur place à l’accueil ou sur mediatheque.ma-ville.fr. »',
    clueWho: 'Source clairement identifiée : la médiathèque officielle de la commune avec adresse et téléphone.',
    clueWhere: 'Lien cohérent (.fr de la ville) et possibilité de s’inscrire directement sur place sans payer en ligne.',
    clueUrgency: 'Aucune menace, aucune urgence artificielle ni demande de mot de passe.',
    verdict: 'info',
    explanation:
      'Tous les indices sont cohérents : source identifiable, pas de pression, pas de demande d’informations secrètes. C’est une information fiable !',
    bestReflex: 'Montrer la page à un parent pour vérifier les horaires ensemble.',
  },
  {
    id: 'fake-reviews',
    channel: 'Page de téléchargement d’une appli',
    headline: '5,0 étoiles — « Meilleur jeu de la galaxie qui donne de l’argent ! »',
    body: 'En regardant les avis, 48 commentaires écrits à la même minute disent exactement : « Super appli 100% géniale téléchargez vite !!! »',
    clueWho: 'Comptes sans photo créés le même jour avec des pseudos aléatoires (User84920, User84921…).',
    clueWhere: 'L’application réclame l’accès aux contacts et aux SMS juste pour un jeu de puzzle.',
    clueUrgency: 'Promesse irréaliste (« donne de l’argent ») et avis copiés-collés par des robots.',
    verdict: 'intox',
    explanation:
      'Ce sont de faux avis générés par des robots pour faire grimper la note d’une application douteuse.',
    bestReflex: 'Lire plusieurs avis détaillés (y compris les avis 2 ou 3 étoiles) et demander l’accord d’un parent.',
  },
  {
    id: 'viral-shark',
    channel: 'Courte vidéo virale',
    headline: 'INCROYABLE : Un requin géant filmé dans la rivière du parc ce matin !',
    body: 'La vidéo dure 4 secondes, l’image tremble beaucoup, aucun journal local n’en parle et les arbres derrière sont des palmiers.',
    clueWho: 'Compte anonyme qui publie chaque jour des vidéos « incroyables » pour faire des vues.',
    clueWhere: 'En vérifiant sur deux sites d’actualités fiables : aucune trace de cette nouvelle.',
    clueUrgency: 'Titre en majuscules (« INCROYABLE ») conçu pour faire partager sans vérifier.',
    verdict: 'intox',
    explanation:
      'C’est un montage / piège à clics (ou vidéo générée par IA). Les détails du décor (palmiers) et l’absence de source fiable trahissent l’intox.',
    bestReflex: 'Croiser l’info avec une source officielle et observer les détails du décor.',
  },
];

export function InfoIntoxLab({ isCompleted, onComplete }: InfoIntoxLabProps) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [openedClues, setOpenedClues] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, 'info' | 'intox'>>({});

  const activeCase = INFO_CASES[caseIdx];
  const currentAnswer = answers[activeCase.id];
  const isAnswered = Boolean(currentAnswer);
  const isRight = currentAnswer === activeCase.verdict;

  const answeredCount = Object.keys(answers).length;
  const score = INFO_CASES.filter((c) => answers[c.id] === c.verdict).length;
  const finished = answeredCount === INFO_CASES.length;

  const toggleClue = (clueKey: string) => {
    setOpenedClues((prev) => (prev.includes(clueKey) ? prev : [...prev, clueKey]));
  };

  const handleVerdict = (choice: 'info' | 'intox') => {
    if (isAnswered) return;
    const nextAnswers = { ...answers, [activeCase.id]: choice };
    setAnswers(nextAnswers);

    const nextCount = Object.keys(nextAnswers).length;
    const nextScore = INFO_CASES.filter((c) => nextAnswers[c.id] === c.verdict).length;
    if (nextCount === INFO_CASES.length && nextScore >= 4 && !isCompleted) {
      onComplete();
    }
  };

  const handleNext = () => {
    setCaseIdx((prev) => Math.min(INFO_CASES.length - 1, prev + 1));
    setOpenedClues([]);
  };

  const handleRestart = () => {
    setCaseIdx(0);
    setOpenedClues([]);
    setAnswers({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 25 · Méthode des 3 réflexes de vérification
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Détective « Info ou Intox ? »
          </h2>
          <p className="mt-1 text-sm text-[#5A6E66]">
            Examine chaque dossier avec les 3 loupes (Qui parle ? Où ça mène ? Est-ce pressé ?),
            puis tranche : Info fiable ou Intox !
          </p>
        </div>

        <span className="text-xs font-semibold text-[#5A6E66] tabular-nums">
          Dossier {caseIdx + 1} / {INFO_CASES.length} · Score :{' '}
          <strong className="text-[#168061]">{score}</strong>
        </span>
      </div>

      {/* Case Card */}
      <div className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#5A6E66]">
          <span className="font-semibold text-[#168061]">{activeCase.channel}</span>
          <span className="tabular-nums">Indices examinés : {openedClues.length} / 3</span>
        </div>

        <div className="rounded-xl bg-white border border-[#E2ECE7] p-4 space-y-2">
          <h3 className="text-base font-bold text-[#132620]">{activeCase.headline}</h3>
          <p className="text-sm text-[#2A3E36] leading-relaxed">{activeCase.body}</p>
        </div>

        {/* 3 Investigation Reflexes */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#132620] flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
            <span>Utilise les 3 loupes du détective avant de voter :</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { key: 'who', label: '1. Qui parle ?', icon: UserCheck, clue: activeCase.clueWho },
              { key: 'where', label: '2. Où ça mène ?', icon: Link2, clue: activeCase.clueWhere },
              {
                key: 'urgency',
                label: '3. Est-ce pressé ?',
                icon: Clock,
                clue: activeCase.clueUrgency,
              },
            ].map((lens) => {
              const Icon = lens.icon;
              const revealed = openedClues.includes(lens.key);
              return (
                <button
                  key={lens.key}
                  type="button"
                  onClick={() => toggleClue(lens.key)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    revealed
                      ? 'bg-white border-[#168061]'
                      : 'bg-white border-[#DCE8E2] hover:border-[#B6D9CA]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#168061] flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{lens.label}</span>
                  </p>
                  <p className="mt-1.5 text-xs text-[#2A3E36] leading-relaxed">
                    {revealed ? lens.clue : 'Clique pour inspecter cet indice…'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Verdict Buttons */}
        {!isAnswered ? (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleVerdict('info')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Info fiable</span>
            </button>
            <button
              type="button"
              onClick={() => handleVerdict('intox')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#B54708] hover:bg-[#93370D] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              <span>Intox / Piège</span>
            </button>
          </div>
        ) : (
          <div
            role="status"
            className={`p-4 rounded-xl border space-y-2 ${
              isRight
                ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
            }`}
          >
            <p className="text-sm font-bold flex items-center gap-2">
              {isRight ? (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isRight ? 'Bien vu, détective !' : 'Raté pour ce dossier — voici pourquoi :'}
              </span>
            </p>
            <p className="text-xs leading-relaxed text-[#132620]">{activeCase.explanation}</p>
            <p className="text-xs font-semibold text-[#0F5C45]">
              Bon réflexe : {activeCase.bestReflex}
            </p>

            {caseIdx < INFO_CASES.length - 1 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Dossier suivant</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {finished && (
        <div className="p-4 rounded-xl bg-white border border-[#168061] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#132620]">
              Enquête terminée : {score} / {INFO_CASES.length} dossiers résolus !
            </p>
            <p className="text-xs text-[#5A6E66] mt-0.5">
              {score >= 4
                ? 'Défi validé ! Tu sais vérifier Qui parle, Où ça mène et s’il y a une fausse urgence.'
                : 'Il faut au moins 4/5 pour valider le défi — retente ta chance !'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Refaire l’enquête</span>
          </button>
        </div>
      )}
    </div>
  );
}
