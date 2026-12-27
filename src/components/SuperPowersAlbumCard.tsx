import { useState } from 'react';
import {
  KeyRound,
  MailWarning,
  Link2,
  Smartphone,
  Camera,
  RefreshCw,
  GlobeLock,
  Fingerprint,
  Home,
  SearchCheck,
  ShieldCheck,
  Terminal,
  Lock,
  Printer,
  Scissors,
  ArrowRight,
  Check,
} from 'lucide-react';
import type { LabId } from './MiniLabSection';

interface SuperPowersAlbumCardProps {
  explorerName?: string;
  completedLabs: LabId[];
  onLaunchLab: (labId: LabId) => void;
}

interface PowerCard {
  id: string;
  number: string;
  title: string;
  category: string;
  labId: LabId;
  powerLine: string;
  realReflex: string;
  icon: typeof KeyRound;
}

const SUPER_POWER_CARDS: PowerCard[] = [
  {
    id: 'sp-password',
    number: '01',
    title: 'Forteresse de Mots',
    category: 'Défense',
    labId: 'password',
    powerLine: 'Transforme 4 mots rigolos en coffre-fort impossible à deviner.',
    realReflex: 'Utiliser une phrase longue et unique pour chaque compte.',
    icon: KeyRound,
  },
  {
    id: 'sp-phishing',
    number: '02',
    title: 'Radar Anti-Phishing',
    category: 'Vigilance',
    labId: 'phishing',
    powerLine: 'Détecte instantanément les faux cadeaux et les fausses urgences.',
    realReflex: 'Ne jamais cliquer sous pression : demander d’abord à un parent.',
    icon: MailWarning,
  },
  {
    id: 'sp-url',
    number: '03',
    title: 'Loupe d’Adresse Web',
    category: 'Vigilance',
    labId: 'url',
    powerLine: 'Repère les fausses lettres (r0blox) juste avant le premier « / ».',
    realReflex: 'Toujours lire le vrai nom de domaine avant d’entrer un mot de passe.',
    icon: Link2,
  },
  {
    id: 'sp-2fa',
    number: '04',
    title: 'Bouclier 2FA',
    category: 'Défense',
    labId: 'twofactor',
    powerLine: 'Ajoute une seconde clé temporaire à 6 chiffres qui change toutes les 30 s.',
    realReflex: 'Activer la double authentification sur les jeux et comptes importants.',
    icon: Smartphone,
  },
  {
    id: 'sp-photo',
    number: '05',
    title: 'Gardien des Photos',
    category: 'Vie privée',
    labId: 'photo',
    powerLine: 'Efface les traces GPS invisibles cachées dans les fichiers photo.',
    realReflex: 'Ne jamais publier son école, sa rue ou sa position exacte.',
    icon: Camera,
  },
  {
    id: 'sp-cipher',
    number: '06',
    title: 'Maître de César',
    category: 'Crypto',
    labId: 'cipher',
    powerLine: 'Chiffre et déchiffre les messages secrets en tournant l’alphabet.',
    realReflex: 'Comprendre qu’une clé secrète protège le sens d’un message.',
    icon: RefreshCw,
  },
  {
    id: 'sp-https',
    number: '07',
    title: 'Tunnel Secret HTTPS',
    category: 'Crypto',
    labId: 'https',
    powerLine: 'Enferme chaque paquet Wi-Fi dans un vrai cadenas chiffré.',
    realReflex: 'Vérifier le cadenas HTTPS avant toute connexion en ligne.',
    icon: GlobeLock,
  },
  {
    id: 'sp-sha256',
    number: '08',
    title: 'Sceau SHA-256',
    category: 'Crypto',
    labId: 'sha256',
    powerLine: 'Repère au premier coup d’œil si un fichier a été modifié d’une seule lettre.',
    realReflex: 'Télécharger uniquement depuis les sites et magasins officiels.',
    icon: Fingerprint,
  },
  {
    id: 'sp-smarthome',
    number: '09',
    title: 'Gardien de la Maison',
    category: 'Maison',
    labId: 'smarthome',
    powerLine: 'Verrouille la box Wi-Fi, la console, la tablette et la webcam familiale.',
    realReflex: 'Installer les mises à jour et couper micro/caméra inutilisés.',
    icon: Home,
  },
  {
    id: 'sp-infointox',
    number: '10',
    title: 'Détective Info/Intox',
    category: 'Esprit critique',
    labId: 'infointox',
    powerLine: 'Démasque les rumeurs virales et faux avis avec les 3 loupes.',
    realReflex: 'Vérifier Qui parle, Où ça mène et s’il y a une fausse urgence.',
    icon: SearchCheck,
  },
  {
    id: 'sp-firewall',
    number: '11',
    title: 'Capitaine Pare-Feu',
    category: 'Code',
    labId: 'firewall',
    powerLine: 'Filtre les paquets réseau grâce à des règles logiques SI… ALORS.',
    realReflex: 'Penser de façon structurée pour bloquer les intrusions.',
    icon: ShieldCheck,
  },
  {
    id: 'sp-terminal',
    number: '12',
    title: 'As du Terminal',
    category: 'Code',
    labId: 'terminal',
    powerLine: 'Explore les dossiers d’un ordinateur avec de vraies commandes Linux.',
    realReflex: 'Utiliser ls, cd et cat pour enquêter comme un pro en sécurité.',
    icon: Terminal,
  },
];

export function SuperPowersAlbumCard({
  explorerName,
  completedLabs,
  onLaunchLab,
}: SuperPowersAlbumCardProps) {
  const displayName = explorerName?.trim() || 'Cyber-Explorateur Junior';
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  const unlockedCards = SUPER_POWER_CARDS.filter((c) => completedLabs.includes(c.labId));
  const visibleCards = SUPER_POWER_CARDS.filter((c) => {
    const unlocked = completedLabs.includes(c.labId);
    if (filter === 'unlocked') return unlocked;
    if (filter === 'locked') return !unlocked;
    return true;
  });

  const selectedCard = SUPER_POWER_CARDS.find((c) => c.id === selectedCardId) ?? null;

  const handlePrintAlbum = () => {
    document.body.classList.add('printing-superpowers');
    const cleanup = () => {
      document.body.classList.remove('printing-superpowers');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    window.setTimeout(cleanup, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6 no-print">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#168061]">
              Collection à débloquer · Planche A4 à découper
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#132620]">
              Album des 12 Cartes « Super-Pouvoirs Cyber »
            </h2>
            <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
              Chaque défi réussi dans le Mini-Labo débloque une carte de héros pour {displayName}.
              Clique sur une carte verrouillée pour lancer sa mission, ou imprime la planche A4 !
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="text-xs font-semibold text-[#132620] tabular-nums">
              Débloquées :{' '}
              <strong className="text-[#168061]">
                {unlockedCards.length} / {SUPER_POWER_CARDS.length}
              </strong>
            </span>
            <button
              type="button"
              onClick={handlePrintAlbum}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Imprimer mes cartes A4</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl">
          {[
            { id: 'all', label: `Toutes (${SUPER_POWER_CARDS.length})` },
            { id: 'unlocked', label: `Débloquées (${unlockedCards.length})` },
            {
              id: 'locked',
              label: `À débloquer (${SUPER_POWER_CARDS.length - unlockedCards.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as 'all' | 'unlocked' | 'locked')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-[#132620] shadow-xs'
                  : 'text-[#5A6E66] hover:text-[#132620]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {visibleCards.map((card) => {
            const Icon = card.icon;
            const unlocked = completedLabs.includes(card.labId);
            const isSelected = selectedCard?.id === card.id;

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedCardId(isSelected ? null : card.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                  unlocked
                    ? isSelected
                      ? 'bg-[#E6F4EE] border-[#168061]'
                      : 'bg-white border-[#B6D9CA] hover:border-[#168061]'
                    : 'bg-[#F7FAF8] border-[#E2ECE7] hover:border-[#C5D6CE]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-[#5A6E66] tabular-nums">
                    <span>
                      N°{card.number} · {card.category}
                    </span>
                    <span
                      className={`font-semibold inline-flex items-center gap-1 ${
                        unlocked ? 'text-[#168061]' : 'text-[#738A80]'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Check className="w-3 h-3" aria-hidden="true" />
                          <span>Obtenue</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          <span>Verrouillée</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        unlocked
                          ? 'bg-[#168061] text-white'
                          : 'bg-[#E7F0EB] text-[#738A80]'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-sm font-bold text-[#132620] leading-snug">{card.title}</h3>
                  </div>

                  <p className="text-xs text-[#5A6E66] leading-relaxed">{card.powerLine}</p>
                </div>

                <p className="text-[11px] font-semibold text-[#168061] pt-2 border-t border-[#EDF3EF]">
                  {unlocked ? 'Voir le réflexe de héros →' : 'Ouvrir la mission →'}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Card Inspector */}
        {selectedCard && (
          <div className="p-5 rounded-xl bg-[#F3F7F5] border border-[#DCE8E2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#168061]">
                Carte N°{selectedCard.number} · {selectedCard.title}
              </p>
              <p className="text-sm text-[#132620] font-semibold">
                Réflexe dans la vraie vie : {selectedCard.realReflex}
              </p>
              <p className="text-xs text-[#5A6E66]">
                {completedLabs.includes(selectedCard.labId)
                  ? 'Super-pouvoir déjà débloqué dans ton album !'
                  : 'Réussis le défi correspondant dans le Mini-Labo pour débloquer cette carte.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLaunchLab(selectedCard.labId)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>
                {completedLabs.includes(selectedCard.labId) ? 'Rejouer ce défi' : 'Lancer la mission'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Printable A4 Super-Powers Cut-Out Sheet */}
      <div className="print-superpowers hidden print:block bg-white p-6 space-y-4">
        <div className="flex items-start justify-between border-b-2 border-[#168061] pb-3">
          <div>
            <p className="text-xs font-bold text-[#168061]">
              CyberAventure Junior · Album à découper
            </p>
            <h2 className="text-xl font-bold text-[#132620]">
              Cartes « Super-Pouvoirs Cyber » de {displayName}
            </h2>
            <p className="text-xs text-[#5A6E66]">
              Cartes débloquées : {unlockedCards.length} / {SUPER_POWER_CARDS.length}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6E66]">
            <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Planche A4</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {SUPER_POWER_CARDS.map((card) => {
            const unlocked = completedLabs.includes(card.labId);
            return (
              <div
                key={card.id}
                className="border-2 border-dashed border-[#168061] rounded-xl p-3 space-y-1.5 break-inside-avoid"
              >
                <div className="flex items-center justify-between text-[10px] font-bold text-[#168061]">
                  <span>N°{card.number} · {card.category}</span>
                  <span>{unlocked ? 'DÉBLOQUÉE' : 'À GAGNER'}</span>
                </div>
                <p className="text-sm font-bold text-[#132620]">{card.title}</p>
                <p className="text-[11px] text-[#2A3E36] leading-snug">{card.powerLine}</p>
                <p className="text-[10px] font-semibold text-[#0F5C45] pt-1 border-t border-[#E2ECE7]">
                  Réflexe : {card.realReflex}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
