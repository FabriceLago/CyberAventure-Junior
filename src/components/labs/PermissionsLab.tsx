import { useState } from 'react';
import {
  Camera,
  Check,
  Compass,
  FolderOpen,
  Mic,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';

interface PermissionsLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

type PermId = 'camera' | 'mic' | 'gps' | 'contacts' | 'storage';

interface PermOption {
  id: PermId;
  label: string;
  desc: string;
  required: boolean;
  spyWarning: string;
  neededReason: string;
}

interface AppScenario {
  id: string;
  name: string;
  subtitle: string;
  goal: string;
  permissions: PermOption[];
}

const APP_SCENARIOS: AppScenario[] = [
  {
    id: 'flashlight',
    name: 'Lampe Torche Turbo',
    subtitle: 'Éclaire la chambre dans le noir',
    goal: 'Une lampe torche utilise uniquement le flash (qui fait partie du module caméra).',
    permissions: [
      {
        id: 'camera',
        label: 'Flash / Caméra',
        desc: 'Allumer la petite lampe LED au dos',
        required: true,
        spyWarning: '',
        neededReason: 'Indispensable : la lampe LED est reliée au module caméra.',
      },
      {
        id: 'gps',
        label: 'Position GPS',
        desc: 'Savoir dans quelle rue tu habites',
        required: false,
        spyWarning: 'Cette lampe torche vendrait ton adresse à des publicitaires !',
        neededReason: '',
      },
      {
        id: 'contacts',
        label: 'Carnet de contacts',
        desc: 'Lire les numéros de ta famille',
        required: false,
        spyWarning: 'L’appli a essayé de copier les numéros de maman et papa !',
        neededReason: '',
      },
      {
        id: 'mic',
        label: 'Microphone',
        desc: 'Écouter les sons autour de toi',
        required: false,
        spyWarning: 'Une lampe torche n’a aucune raison d’écouter ta voix.',
        neededReason: '',
      },
    ],
  },
  {
    id: 'soccer',
    name: 'Foot Champion Solo',
    subtitle: 'Jeu de foot hors-ligne sans Internet',
    goal: 'Ce jeu solo sauvegarde juste tes scores sur la tablette.',
    permissions: [
      {
        id: 'storage',
        label: 'Sauvegarde locale',
        desc: 'Enregistrer tes coupes et ton score',
        required: true,
        spyWarning: '',
        neededReason: 'Utile pour garder ta progression quand tu fermes le jeu.',
      },
      {
        id: 'mic',
        label: 'Microphone',
        desc: 'Enregistrer ta voix en continu',
        required: false,
        spyWarning: 'C’est un jeu solo : il n’y a même pas de chat vocal !',
        neededReason: '',
      },
      {
        id: 'gps',
        label: 'Position GPS',
        desc: 'Te localiser au mètre près',
        required: false,
        spyWarning: 'Pas besoin de savoir où se trouve ta maison pour tirer un penalty.',
        neededReason: '',
      },
      {
        id: 'contacts',
        label: 'Carnet de contacts',
        desc: 'Lire les noms de tes amis',
        required: false,
        spyWarning: 'Un jeu hors-ligne n’a pas à fouiller dans les contacts.',
        neededReason: '',
      },
    ],
  },
  {
    id: 'bike-gps',
    name: 'Balade Vélo Famille',
    subtitle: 'Carte des pistes cyclables',
    goal: 'Affiche ta position sur la carte et garde le parcours en mémoire.',
    permissions: [
      {
        id: 'gps',
        label: 'Position GPS',
        desc: 'Afficher le point bleu sur la carte',
        required: true,
        spyWarning: '',
        neededReason: 'Nécessaire pour suivre le chemin à vélo (uniquement quand l’appli est ouverte).',
      },
      {
        id: 'storage',
        label: 'Sauvegarde locale',
        desc: 'Télécharger la carte hors-ligne',
        required: true,
        spyWarning: '',
        neededReason: 'Permet de lire la carte même sans réseau en forêt.',
      },
      {
        id: 'camera',
        label: 'Caméra',
        desc: 'Prendre des photos en arrière-plan',
        required: false,
        spyWarning: 'Une carte vélo n’a pas besoin d’accéder à ta caméra.',
        neededReason: '',
      },
      {
        id: 'contacts',
        label: 'Carnet de contacts',
        desc: 'Lire tous tes numéros',
        required: false,
        spyWarning: 'Refuse : l’appli peut tracer la route sans connaître tes contacts.',
        neededReason: '',
      },
    ],
  },
  {
    id: 'cartoon-studio',
    name: 'Studio Dessin & Voix',
    subtitle: 'Crée des mini dessins animés avec ta voix',
    goal: 'Tu dessines, tu fais la voix des personnages et tu sauvegardes ta vidéo.',
    permissions: [
      {
        id: 'mic',
        label: 'Microphone',
        desc: 'Enregistrer la voix des personnages',
        required: true,
        spyWarning: '',
        neededReason: 'Logique : tu enregistres les dialogues de ton dessin animé !',
      },
      {
        id: 'storage',
        label: 'Sauvegarde locale',
        desc: 'Enregistrer ton dessin animé',
        required: true,
        spyWarning: '',
        neededReason: 'Indispensable pour retrouver tes créations plus tard.',
      },
      {
        id: 'gps',
        label: 'Position GPS',
        desc: 'Connaître ta ville exacte',
        required: false,
        spyWarning: 'Pourquoi un studio de dessin voudrait savoir où tu te trouves ?',
        neededReason: '',
      },
      {
        id: 'contacts',
        label: 'Carnet de contacts',
        desc: 'Accéder aux numéros de téléphone',
        required: false,
        spyWarning: 'Inutile pour dessiner : bloque l’accès aux contacts.',
        neededReason: '',
      },
    ],
  },
];

function PermIcon({ id }: { id: PermId }) {
  switch (id) {
    case 'camera':
      return <Camera className="w-4 h-4" aria-hidden="true" />;
    case 'mic':
      return <Mic className="w-4 h-4" aria-hidden="true" />;
    case 'gps':
      return <Compass className="w-4 h-4" aria-hidden="true" />;
    case 'contacts':
      return <Users className="w-4 h-4" aria-hidden="true" />;
    case 'storage':
      return <FolderOpen className="w-4 h-4" aria-hidden="true" />;
  }
}

export function PermissionsLab({ isCompleted, onComplete }: PermissionsLabProps) {
  const [activeAppIdx, setActiveAppIdx] = useState(0);
  const [allowedByApp, setAllowedByApp] = useState<Record<string, PermId[]>>({
    flashlight: ['camera', 'gps', 'contacts', 'mic'],
    soccer: ['storage', 'mic', 'gps', 'contacts'],
    'bike-gps': ['gps', 'storage', 'camera', 'contacts'],
    'cartoon-studio': ['mic', 'storage', 'gps', 'contacts'],
  });
  const [checkedFeedback, setCheckedFeedback] = useState<{
    ok: boolean;
    messages: string[];
  } | null>(null);
  const [securedApps, setSecuredApps] = useState<string[]>([]);

  const app = APP_SCENARIOS[activeAppIdx];
  const currentAllowed = allowedByApp[app.id] ?? [];

  const handleTogglePerm = (permId: PermId) => {
    setCheckedFeedback(null);
    setAllowedByApp((prev) => {
      const list = prev[app.id] ?? [];
      const next = list.includes(permId)
        ? list.filter((item) => item !== permId)
        : [...list, permId];
      return { ...prev, [app.id]: next };
    });
  };

  const handleVerifyApp = () => {
    const messages: string[] = [];
    let allGood = true;

    for (const perm of app.permissions) {
      const isAllowed = currentAllowed.includes(perm.id);
      if (perm.required && !isAllowed) {
        allGood = false;
        messages.push(`Tu as bloqué « ${perm.label} », mais l’appli en a besoin : ${perm.neededReason}`);
      } else if (!perm.required && isAllowed) {
        allGood = false;
        messages.push(`Piège « ${perm.label} » laissé ouvert : ${perm.spyWarning}`);
      }
    }

    if (allGood) {
      const nextSecured = securedApps.includes(app.id)
        ? securedApps
        : [...securedApps, app.id];
      setSecuredApps(nextSecured);
      setCheckedFeedback({
        ok: true,
        messages: [
          `Bravo ! « ${app.name} » fonctionne parfaitement sans aucune permission espionne.`,
        ],
      });
      if (nextSecured.length >= 3 && !isCompleted) {
        onComplete();
      }
    } else {
      setCheckedFeedback({ ok: false, messages });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 14 · La Lampe Torche Espionne
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Coupe les permissions abusives sur la tablette
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Avant d’installer une appli gratuite, vérifie ce qu’elle réclame ! Garde uniquement ce
            qui est logique et bloque les accès curieux sur au moins <strong>3 applis</strong>.
          </p>
        </div>
        <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums shrink-0">
          {securedApps.length} / {APP_SCENARIOS.length} applis sécurisées
        </span>
      </div>

      {/* App selector row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {APP_SCENARIOS.map((item, idx) => {
          const done = securedApps.includes(item.id);
          const selected = idx === activeAppIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveAppIdx(idx);
                setCheckedFeedback(null);
              }}
              className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                selected
                  ? 'bg-[#E6F4EE] border-[#168061] text-[#0F5C45]'
                  : 'bg-[#F7FAF8] border-[#E2ECE7] text-[#132620] hover:bg-[#EDF5F1]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-xs font-semibold truncate">{item.name}</span>
                {done && <Check className="w-3.5 h-3.5 text-[#168061] shrink-0" aria-hidden="true" />}
              </div>
              <p className="mt-0.5 text-[11px] text-[#5A6E66] truncate">{item.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Simulated Tablet Permission Card */}
      <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-5 space-y-4">
        <div className="flex items-start gap-3 pb-4 border-b border-[#E2ECE7]">
          <span className="w-10 h-10 rounded-xl bg-[#168061] text-white flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-[#132620]">{app.name}</h3>
            <p className="text-xs text-[#5A6E66] mt-0.5">{app.subtitle}</p>
            <p className="text-xs text-[#0F5C45] font-medium mt-1">Indice : {app.goal}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {app.permissions.map((perm) => {
            const allowed = currentAllowed.includes(perm.id);
            return (
              <button
                key={perm.id}
                type="button"
                onClick={() => handleTogglePerm(perm.id)}
                aria-pressed={allowed}
                className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  allowed
                    ? 'bg-white border-[#B6D9CA]'
                    : 'bg-[#F1F5F3] border-[#DCE8E2] opacity-85'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      allowed ? 'bg-[#E6F4EE] text-[#168061]' : 'bg-white text-[#6C8279]'
                    }`}
                  >
                    <PermIcon id={perm.id} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#132620]">{perm.label}</p>
                    <p className="text-[11px] text-[#5A6E66] leading-snug">{perm.desc}</p>
                  </div>
                </div>

                <span
                  className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                    allowed ? 'text-[#168061]' : 'text-[#5A6E66]'
                  }`}
                >
                  {allowed ? 'Autorisé' : 'Bloqué'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#5A6E66]">
            Clique sur chaque permission pour l’autoriser ou la bloquer.
          </p>
          <button
            type="button"
            onClick={handleVerifyApp}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Vérifier cette appli</span>
          </button>
        </div>
      </div>

      {/* Feedback Panel */}
      {checkedFeedback && (
        <div
          className={`rounded-xl border p-4 space-y-1.5 text-xs leading-relaxed ${
            checkedFeedback.ok
              ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
              : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
          }`}
          role="status"
        >
          <div className="flex items-center gap-2 font-semibold">
            {checkedFeedback.ok ? (
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {checkedFeedback.ok
                ? 'Réglage parfait !'
                : 'Attention, certains réglages posent problème :'}
            </span>
          </div>
          <ul className="space-y-1 pl-6 list-disc">
            {checkedFeedback.messages.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-xs font-semibold text-[#0F5C45] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Tu sais repérer les applis trop curieuses avant de dire « Oui » à tout.
          </span>
        </div>
      )}
    </div>
  );
}
