import { useState } from 'react';
import {
  Check,
  AlertTriangle,
  Wifi,
  Speaker,
  Gamepad2,
  Camera,
  Tablet,
  Watch,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

interface SmartHomeLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface HomeDevice {
  id: string;
  name: string;
  room: string;
  x: number;
  y: number;
  riskSummary: string;
  currentSetting: string;
  icon: typeof Wifi;
  options: {
    id: string;
    label: string;
    isSafe: boolean;
    feedback: string;
  }[];
}

const HOME_DEVICES: HomeDevice[] = [
  {
    id: 'wifi-box',
    name: 'Box Wi-Fi',
    room: 'Salon',
    x: 115,
    y: 95,
    riskSummary: 'Le mot de passe de la box est resté sur « admin1234 » et le réseau est ouvert aux voisins.',
    currentSetting: 'Mot de passe par défaut · WPA désactivé',
    icon: Wifi,
    options: [
      {
        id: 'a',
        label: 'Mettre un mot de passe unique (phrase longue) et activer WPA2/WPA3',
        isSafe: true,
        feedback: 'Bravo ! Un mot de passe long + WPA2/WPA3 empêche les inconnus d’entrer sur le réseau de la maison.',
      },
      {
        id: 'b',
        label: 'Changer juste le nom du Wi-Fi pour « Maison » mais garder admin1234',
        isSafe: false,
        feedback: 'Attention : changer le nom ne protège pas la porte si le mot de passe reste trop facile !',
      },
      {
        id: 'c',
        label: 'Retirer complètement le mot de passe pour que les amis se connectent vite',
        isSafe: false,
        feedback: 'Trop risqué ! Un Wi-Fi ouvert laisse n’importe qui dehors écouter ou utiliser ta connexion.',
      },
    ],
  },
  {
    id: 'speaker',
    name: 'Enceinte vocale',
    room: 'Salon',
    x: 245,
    y: 115,
    riskSummary: 'Les achats par la voix sont activés sans code et le micro écoute en continu.',
    currentSetting: 'Achats vocaux libres · Micro toujours actif',
    icon: Speaker,
    options: [
      {
        id: 'a',
        label: 'Laisser comme ça, c’est plus rigolo quand elle répond toute seule',
        isSafe: false,
        feedback: 'Sans code, quelqu’un peut commander un objet par erreur ou activer l’enceinte sans que tu le veuilles.',
      },
      {
        id: 'b',
        label: 'Désactiver les achats vocaux (ou mettre un code parent) et couper le micro quand on ne l’utilise pas',
        isSafe: true,
        feedback: 'Parfait ! Le bouton physique de coupure micro et le verrouillage des achats protègent toute la famille.',
      },
      {
        id: 'c',
        label: 'Augmenter le volume au maximum pour mieux l’entendre',
        isSafe: false,
        feedback: 'Le volume ne change rien à la confidentialité ni aux achats vocaux.',
      },
    ],
  },
  {
    id: 'console',
    name: 'Console de jeu',
    room: 'Salon',
    x: 180,
    y: 195,
    riskSummary: 'Le chat vocal est ouvert à « Tout le monde » et ton vrai prénom s’affiche en pseudo.',
    currentSetting: 'Chat public ouvert · Pseudo = prénom réel',
    icon: Gamepad2,
    options: [
      {
        id: 'a',
        label: 'Limiter le chat aux « Amis validés par un parent » et choisir un pseudo rigolo',
        isSafe: true,
        feedback: 'Excellent réflexe ! Tu joues tranquille avec tes vrais amis sans révéler ton identité aux inconnus.',
      },
      {
        id: 'b',
        label: 'Ajouter ton âge et ta ville dans la bio du profil',
        isSafe: false,
        feedback: 'Jamais ! Prénom, âge, école et ville sont des informations privées à garder secrètes.',
      },
      {
        id: 'c',
        label: 'Accepter toutes les demandes d’amis pour avoir un grand chiffre',
        isSafe: false,
        feedback: 'Mieux vaut 5 vrais copains que tu connais que 500 inconnus sur Internet.',
      },
    ],
  },
  {
    id: 'webcam',
    name: 'Webcam PC',
    room: 'Bureau',
    x: 420,
    y: 95,
    riskSummary: 'La caméra reste branchée face au bureau avec l’objectif ouvert toute la journée.',
    currentSetting: 'Cache fermé : Non · Permissions navigateur ouvertes',
    icon: Camera,
    options: [
      {
        id: 'a',
        label: 'Fermer le petit cache physique après usage et vérifier quelles applis ont droit à la caméra',
        isSafe: true,
        feedback: 'Super ! Un simple cache coulissant (ou débrancher la webcam) garantit zéro surprise.',
      },
      {
        id: 'b',
        label: 'Autoriser tous les sites de jeux à utiliser la caméra automatiquement',
        isSafe: false,
        feedback: 'Un site de jeu n’a aucune raison d’allumer ta caméra sans ton accord.',
      },
      {
        id: 'c',
        label: 'Mettre la lumière de la pièce plus faible',
        isSafe: false,
        feedback: 'La lumière ne bloque pas l’accès numérique à la caméra ou au micro.',
      },
    ],
  },
  {
    id: 'tablet',
    name: 'Tablette enfant',
    room: 'Chambre',
    x: 420,
    y: 205,
    riskSummary: 'La tablette affiche « 2 mises à jour de sécurité en retard » et n’a pas de code de verrouillage.',
    currentSetting: 'Mises à jour en retard · Aucun code d’écran',
    icon: Tablet,
    options: [
      {
        id: 'a',
        label: 'Ignorer les mises à jour car elles prennent 5 minutes',
        isSafe: false,
        feedback: 'Les mises à jour réparent les failles de sécurité découvertes : les ignorer laisse la porte entrouverte.',
      },
      {
        id: 'b',
        label: 'Télécharger des jeux depuis des sites inconnus au lieu du magasin officiel',
        isSafe: false,
        feedback: 'Les sites inconnus cachent souvent des virus dans de faux jeux gratuits.',
      },
      {
        id: 'c',
        label: 'Installer les mises à jour avec un parent et activer un code de verrouillage',
        isSafe: true,
        feedback: 'Top ! Une tablette à jour + un code écran ferment presque toutes les failles courantes.',
      },
    ],
  },
  {
    id: 'watch',
    name: 'Montre connectée',
    room: 'Entrée',
    x: 300,
    y: 235,
    riskSummary: 'L’application de la montre partage automatiquement le trajet du parc sur un profil public.',
    currentSetting: 'Partage GPS : Public · Bluetooth visible partout',
    icon: Watch,
    options: [
      {
        id: 'a',
        label: 'Passer le partage GPS en « Privé (Famille uniquement) »',
        isSafe: true,
        feedback: 'Bravo ! Seuls tes parents doivent pouvoir voir où tu vas, jamais des inconnus en ligne.',
      },
      {
        id: 'b',
        label: 'Publier tes horaires exacts de sortie d’école sur la carte publique',
        isSafe: false,
        feedback: 'Surtout pas ! Tes trajets et horaires quotidiens doivent rester strictement privés.',
      },
      {
        id: 'c',
        label: 'Laisser le partage public pour comparer tes pas avec le monde entier',
        isSafe: false,
        feedback: 'On peut compter ses pas en privé sans montrer la carte de sa maison à des inconnus.',
      },
    ],
  },
];

export function SmartHomeLab({ isCompleted, onComplete }: SmartHomeLabProps) {
  const [selectedId, setSelectedId] = useState<string>(HOME_DEVICES[0].id);
  const [securedIds, setSecuredIds] = useState<string[]>([]);
  const [feedbackByDevice, setFeedbackByDevice] = useState<
    Record<string, { ok: boolean; text: string }>
  >({});

  const activeDevice =
    HOME_DEVICES.find((d) => d.id === selectedId) ?? HOME_DEVICES[0];
  const ActiveIcon = activeDevice.icon;
  const activeFeedback = feedbackByDevice[activeDevice.id];
  const isDeviceSecured = securedIds.includes(activeDevice.id);
  const allSecured = securedIds.length === HOME_DEVICES.length;

  const handleChooseOption = (option: HomeDevice['options'][number]) => {
    setFeedbackByDevice((prev) => ({
      ...prev,
      [activeDevice.id]: { ok: option.isSafe, text: option.feedback },
    }));

    if (option.isSafe && !securedIds.includes(activeDevice.id)) {
      const next = [...securedIds, activeDevice.id];
      setSecuredIds(next);
      if (next.length === HOME_DEVICES.length && !isCompleted) {
        onComplete();
      }
    }
  };

  const handleReset = () => {
    setSecuredIds([]);
    setFeedbackByDevice({});
    setSelectedId(HOME_DEVICES[0].id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 24 · Plan interactif de la maison
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            La Maison Connectée : sécurise les 6 appareils
          </h2>
          <p className="mt-1 text-sm text-[#5A6E66]">
            Clique sur chaque objet dans le plan de la maison pour repérer le réglage risqué et
            appliquer la bonne protection.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#132620] tabular-nums">
            Sécurisés :{' '}
            <strong className="text-[#168061]">
              {securedIds.length} / {HOME_DEVICES.length}
            </strong>
          </span>
          {securedIds.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5A6E66] hover:text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Rejouer</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Architectural House Floorplan SVG */}
      <div className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6E66]">
          <span>Plan interactif · Cliquez sur un appareil pour l’inspecter</span>
          <span className="tabular-nums">
            {allSecured ? 'Maison 100 % protégée' : `${HOME_DEVICES.length - securedIds.length} alerte(s) restante(s)`}
          </span>
        </div>

        <svg
          viewBox="0 0 540 285"
          className="w-full h-auto rounded-lg bg-white border border-[#E2ECE7]"
          role="img"
          aria-label="Plan interactif des 6 appareils connectés de la maison"
        >
          {/* Rooms */}
          <rect x="18" y="18" width="295" height="248" rx="10" fill="#F8FBF9" stroke="#C5D6CE" strokeWidth="2" />
          <text x="32" y="40" fontSize="11" fontWeight="700" fill="#5A6E66">
            SALON &amp; ENTRÉE
          </text>

          <rect x="325" y="18" width="197" height="118" rx="10" fill="#F8FBF9" stroke="#C5D6CE" strokeWidth="2" />
          <text x="339" y="40" fontSize="11" fontWeight="700" fill="#5A6E66">
            BUREAU
          </text>

          <rect x="325" y="148" width="197" height="118" rx="10" fill="#F8FBF9" stroke="#C5D6CE" strokeWidth="2" />
          <text x="339" y="170" fontSize="11" fontWeight="700" fill="#5A6E66">
            CHAMBRE
          </text>

          {/* Subtle Wi-Fi wave lines from router to devices */}
          {HOME_DEVICES.slice(1).map((dev) => {
            const devSafe = securedIds.includes(dev.id);
            return (
              <line
                key={`link-${dev.id}`}
                x1={115}
                y1={95}
                x2={dev.x}
                y2={dev.y}
                stroke={devSafe ? '#168061' : '#D97706'}
                strokeWidth="1.4"
                strokeDasharray={devSafe ? 'none' : '5 4'}
                opacity="0.45"
              />
            );
          })}

          {/* Clickable Device Nodes */}
          {HOME_DEVICES.map((dev) => {
            const safe = securedIds.includes(dev.id);
            const selected = dev.id === activeDevice.id;
            return (
              <g
                key={dev.id}
                onClick={() => setSelectedId(dev.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${dev.name} (${dev.room}) - ${safe ? 'Sécurisé' : 'À sécuriser'}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(dev.id);
                  }
                }}
              >
                {selected && (
                  <circle
                    cx={dev.x}
                    cy={dev.y}
                    r="28"
                    fill="none"
                    stroke="#168061"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                  />
                )}
                <circle
                  cx={dev.x}
                  cy={dev.y}
                  r="21"
                  fill={safe ? '#E6F4EE' : '#FEF3C7'}
                  stroke={safe ? '#168061' : '#D97706'}
                  strokeWidth={selected ? '2.5' : '1.8'}
                />
                <text
                  x={dev.x}
                  y={dev.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={safe ? '#0F5C45' : '#92400E'}
                >
                  {safe ? 'OK' : '!'}
                </text>
                <rect
                  x={dev.x - 48}
                  y={dev.y + 24}
                  width="96"
                  height="18"
                  rx="5"
                  fill={selected ? '#132620' : '#FFFFFF'}
                  stroke={selected ? '#132620' : '#DCE8E2'}
                  strokeWidth="1"
                />
                <text
                  x={dev.x}
                  y={dev.y + 36}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="600"
                  fill={selected ? '#FFFFFF' : '#132620'}
                >
                  {dev.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Accessible Quick Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {HOME_DEVICES.map((dev) => {
            const Icon = dev.icon;
            const safe = securedIds.includes(dev.id);
            const selected = dev.id === activeDevice.id;
            return (
              <button
                key={dev.id}
                type="button"
                onClick={() => setSelectedId(dev.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left text-xs font-semibold transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#168061] border-[#168061] text-white'
                    : 'bg-white border-[#DCE8E2] text-[#132620] hover:border-[#B6D9CA]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{dev.name}</span>
                </span>
                <span
                  className={`text-[11px] shrink-0 ${
                    selected
                      ? 'text-[#D6EFE3]'
                      : safe
                      ? 'text-[#168061]'
                      : 'text-[#B54708]'
                  }`}
                >
                  {safe ? 'OK' : 'Alerte'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Device Inspection & Action Panel */}
      <div className="rounded-xl border border-[#E2ECE7] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isDeviceSecured
                  ? 'bg-[#E6F4EE] text-[#168061]'
                  : 'bg-[#FEF3C7] text-[#B54708]'
              }`}
            >
              <ActiveIcon className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs text-[#5A6E66]">
                {activeDevice.room} · {activeDevice.currentSetting}
              </p>
              <h3 className="text-base font-bold text-[#132620]">{activeDevice.name}</h3>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              isDeviceSecured ? 'text-[#168061]' : 'text-[#B54708]'
            }`}
          >
            {isDeviceSecured ? (
              <>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Appareil sécurisé</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                <span>Réglage à corriger</span>
              </>
            )}
          </span>
        </div>

        <p className="text-sm text-[#2A3E36] leading-relaxed">{activeDevice.riskSummary}</p>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#132620]">
            Quelle action choisis-tu pour protéger cet appareil ?
          </p>
          {activeDevice.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChooseOption(opt)}
              className="w-full text-left px-4 py-3 rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] hover:bg-[#E6F4EE] hover:border-[#168061] text-sm text-[#132620] transition-colors cursor-pointer"
            >
              {opt.label}
            </button>
          ))}
        </div>

        {activeFeedback && (
          <div
            role="status"
            className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
              activeFeedback.ok
                ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
            }`}
          >
            {activeFeedback.ok ? (
              <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{activeFeedback.text}</span>
          </div>
        )}
      </div>

      {allSecured && (
        <div
          role="status"
          className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-sm text-[#0F5C45] flex items-center gap-2.5 font-semibold"
        >
          <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            Mission accomplie ! Tous les objets connectés de la maison sont verrouillés et mis à
            jour.
          </span>
        </div>
      )}
    </div>
  );
}
