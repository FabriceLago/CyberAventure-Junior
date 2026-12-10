import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Cookie,
  Eye,
  EyeOff,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ReadAloudButton } from '../ReadAloudButton';

interface CookieTrapLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface CookieBannerCase {
  id: string;
  siteName: string;
  headline: string;
  body: string;
  trackers: string[];
  choices: {
    id: string;
    label: string;
    style: 'trap-big-green' | 'subtle-link' | 'neutral';
    isSafe: boolean;
    feedback: string;
  }[];
}

const COOKIE_CASES: CookieBannerCase[] = [
  {
    id: 'ck-1',
    siteName: 'coloriages-dinosaures.fr',
    headline: 'Nous adorons les cookies !',
    body: 'Pour continuer sur nos coloriages gratuits, clique vite sur le gros bouton vert afin de partager tes visites avec nos 142 partenaires publicitaires.',
    trackers: ['Pub-Suiveur 3000', 'Radar-Achats', 'Caméra-Clics'],
    choices: [
      {
        id: 'accept',
        label: 'TOUT ACCEPTER ET CONTINUER',
        style: 'trap-big-green',
        isSafe: false,
        feedback:
          'Oups ! Le gros bouton vert était un piège visuel (dark pattern) : 3 traceurs publicitaires viennent de s’accrocher à ton navigateur.',
      },
      {
        id: 'refuse',
        label: 'Continuer sans accepter',
        style: 'subtle-link',
        isSafe: true,
        feedback:
          'Bravo ! Même s’il était tout discret, ce bouton bloque les 3 traceurs pub et te laisse colorier tranquillement.',
      },
    ],
  },
  {
    id: 'ck-2',
    siteName: 'quiz-planetes-junior.fr',
    headline: 'Personnalise ton expérience',
    body: 'Ce site fonctionne avec 1 cookie essentiel (pour garder ton score) et 4 traceurs publicitaires optionnels.',
    trackers: ['Traceur-Vidéo', 'Pisteur-Jeux', 'Profil-Pub', 'Partage-Réseaux'],
    choices: [
      {
        id: 'accept-all',
        label: 'OUI, J’ACCEPTE TOUT !',
        style: 'trap-big-green',
        isSafe: false,
        feedback:
          'Attention : en acceptant tout, tu autorises aussi les 4 traceurs publicitaires inutiles pour le quiz !',
      },
      {
        id: 'essential-only',
        label: 'Accepter uniquement les cookies essentiels',
        style: 'neutral',
        isSafe: true,
        feedback:
          'Parfait ! Ton score de quiz reste enregistré grâce au cookie utile, et les 4 espions publicitaires restent dehors.',
      },
    ],
  },
  {
    id: 'ck-3',
    siteName: 'astuces-foot-videos.net',
    headline: 'Gagne du temps : clique ici !',
    body: 'En cliquant sur « J’ai compris », tu autorises nos 89 partenaires à enregistrer ta ville approximative et tes vidéos regardées.',
    trackers: ['Géo-Pub', 'Historique-Vidéo', 'Cibleur-Enfants'],
    choices: [
      {
        id: 'understood',
        label: 'J’ai compris (Accepter)',
        style: 'trap-big-green',
        isSafe: false,
        feedback:
          'Piège malin ! « J’ai compris » voulait en fait dire « J’accepte les traceurs ». Il faut toujours lire avant de cliquer !',
      },
      {
        id: 'reject-all',
        label: 'Paramétrer → Tout refuser',
        style: 'subtle-link',
        isSafe: true,
        feedback:
          'Bien joué ! Passer par « Paramétrer » puis « Tout refuser » est le super-réflexe anti-traceurs.',
      },
    ],
  },
  {
    id: 'ck-4',
    siteName: 'jeu-robots-blocs.org',
    headline: 'Alerte : es-tu sûr de vouloir refuser ?',
    body: 'Si tu refuses les pubs ciblées, tu risques de rater des offres incroyables ! Veux-tu vraiment garder ta vie privée protégée ?',
    trackers: ['Robot-Pub-Max', 'Suiveur-Tablette'],
    choices: [
      {
        id: 'back-accept',
        label: 'Finalement, tout accepter',
        style: 'trap-big-green',
        isSafe: false,
        feedback:
          'C’est une ruse de culpabilisation : le site essaie de te faire changer d’avis. Ne te laisse pas impressionner !',
      },
      {
        id: 'confirm-refuse',
        label: 'Oui, confirmer le refus des traceurs',
        style: 'neutral',
        isSafe: true,
        feedback:
          'Champion ! Tu n’as pas cédé au piège : tous les traceurs sont bloqués.',
      },
    ],
  },
];

export function CookieTrapLab({ isCompleted, onComplete }: CookieTrapLabProps) {
  const [idx, setIdx] = useState(0);
  const [pickedByCase, setPickedByCase] = useState<Record<string, string>>({});

  const current = COOKIE_CASES[idx];
  const pickedId = pickedByCase[current.id] ?? null;
  const pickedChoice = current.choices.find((c) => c.id === pickedId) ?? null;

  const solvedCount = COOKIE_CASES.filter((item) => {
    const p = pickedByCase[item.id];
    return item.choices.find((c) => c.id === p)?.isSafe;
  }).length;

  const handlePick = (choiceId: string) => {
    const next = { ...pickedByCase, [current.id]: choiceId };
    setPickedByCase(next);

    const nextSolved = COOKIE_CASES.filter((item) => {
      const p = next[item.id];
      return item.choices.find((c) => c.id === p)?.isSafe;
    }).length;
    if (nextSolved === COOKIE_CASES.length && !isCompleted) {
      onComplete();
    }
  };

  const handleReset = () => {
    setIdx(0);
    setPickedByCase({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 21 · Vie privée &amp; Dark patterns
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Le Piège des Cookies (Déjouer les bannières rusées)
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Les sites adorent mettre un énorme bouton vert pour te faire accepter leurs espions
            publicitaires. Trouve le bon choix sur les 4 bannières !
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums">
            {solvedCount} / {COOKIE_CASES.length} bloquées
          </span>
          {Object.keys(pickedByCase).length > 0 && (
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

      {/* Case Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {COOKIE_CASES.map((item, i) => {
          const p = pickedByCase[item.id];
          const safe = item.choices.find((c) => c.id === p)?.isSafe;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                i === idx
                  ? 'bg-[#132620] border-[#132620] text-white'
                  : safe === true
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : safe === false
                  ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
                  : 'bg-white border-[#DCE8E2] text-[#5A6E66] hover:bg-[#F3F7F5]'
              }`}
            >
              Site {i + 1}
              {safe === true ? ' · Protégé' : safe === false ? ' · Piégé' : ''}
            </button>
          );
        })}
      </div>

      {/* Simulated Cookie Consent Popup */}
      <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] overflow-hidden">
        <div className="px-4 py-2.5 bg-white border-b border-[#E2ECE7] flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[#5A6E66] truncate">https://{current.siteName}</span>
          <ReadAloudButton
            compact
            text={`Site ${current.siteName}. ${current.headline}. ${current.body}`}
          />
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-2xl bg-white border border-[#DCE8E2] p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                <Cookie className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold text-[#132620]">{current.headline}</h3>
            </div>

            <p className="text-sm text-[#2A3E36] leading-relaxed">{current.body}</p>

            {/* Intentional Dark-Pattern Contrast: Giant Green Button vs Subtle Text Link */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              {current.choices.map((choice) => {
                if (choice.style === 'trap-big-green') {
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handlePick(choice.id)}
                      className="px-5 py-3 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl shadow-xs transition-colors cursor-pointer"
                    >
                      {choice.label}
                    </button>
                  );
                }
                if (choice.style === 'subtle-link') {
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handlePick(choice.id)}
                      className="text-xs font-medium text-[#5A6E66] hover:text-[#132620] underline underline-offset-4 py-2 px-2 transition-colors cursor-pointer self-start sm:self-center"
                    >
                      {choice.label}
                    </button>
                  );
                }
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handlePick(choice.id)}
                    className="px-4 py-2.5 text-xs font-semibold text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors cursor-pointer"
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Tracker Radar */}
          <div className="rounded-xl border border-[#E2ECE7] bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[#132620]">Radar des traceurs publicitaires sur cette page</span>
              <span
                className={
                  pickedChoice?.isSafe
                    ? 'text-[#168061]'
                    : pickedChoice
                    ? 'text-[#B42318]'
                    : 'text-[#5A6E66]'
                }
              >
                {pickedChoice?.isSafe
                  ? 'Tous bloqués'
                  : pickedChoice
                  ? `${current.trackers.length} actifs !`
                  : 'En attente de ton clic…'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {current.trackers.map((tracker) => (
                <div
                  key={tracker}
                  className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                    pickedChoice?.isSafe
                      ? 'bg-[#E6F4EE]/70 border-[#B6D9CA] text-[#0F5C45]'
                      : pickedChoice
                      ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
                      : 'bg-[#F7FAF8] border-[#E2ECE7] text-[#5A6E66]'
                  }`}
                >
                  <span className="font-mono truncate">{tracker}</span>
                  {pickedChoice?.isSafe ? (
                    <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Feedback */}
          {pickedChoice && (
            <div
              role="status"
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                pickedChoice.isSafe
                  ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                  : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
              }`}
            >
              <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                {pickedChoice.isSafe ? (
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{pickedChoice.feedback}</span>
              </div>
              {idx < COOKIE_CASES.length - 1 && pickedChoice.isSafe && (
                <button
                  type="button"
                  onClick={() => setIdx((prev) => prev + 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  <span>Site suivant</span>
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
            Défi validé ! Tu sais repérer les bannières cookies piégées et bloquer les traceurs.
          </span>
        </div>
      )}
    </div>
  );
}
