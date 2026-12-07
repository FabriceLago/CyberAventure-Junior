import {
  Check,
  KeyRound,
  MailWarning,
  RefreshCw,
  ShieldCheck,
  Flag,
  GlobeLock,
  Terminal,
  Camera,
  Bug,
} from 'lucide-react';
import { PasswordLab } from './labs/PasswordLab';
import { PhishingLab } from './labs/PhishingLab';
import { CipherLab } from './labs/CipherLab';
import { FirewallLab } from './labs/FirewallLab';
import { CtfJuniorLab } from './labs/CtfJuniorLab';
import { HttpsJourneyLab } from './labs/HttpsJourneyLab';
import { TerminalLab } from './labs/TerminalLab';
import { PhotoPrivacyLab } from './labs/PhotoPrivacyLab';
import { BugBountyLab } from './labs/BugBountyLab';

export type LabId =
  | 'password'
  | 'phishing'
  | 'cipher'
  | 'firewall'
  | 'ctf'
  | 'https'
  | 'terminal'
  | 'photo'
  | 'bugbounty';

interface MiniLabSectionProps {
  activeLab: LabId;
  onSelectLab: (id: LabId) => void;
  completedLabs: LabId[];
  onCompleteLab: (id: LabId) => void;
}

export const LAB_META: {
  id: LabId;
  shortTitle: string;
  fullTitle: string;
  conceptTitle: string;
  conceptBody: string;
  bridgeNote: string;
  icon: typeof KeyRound;
}[] = [
  {
    id: 'password',
    shortTitle: 'Mots de passe',
    fullTitle: 'Coffre à mots de passe solides',
    conceptTitle: 'Pourquoi la longueur bat la complexité',
    conceptBody:
      'Un programme automatique peut tester des millions de mots courts en une seconde. Une phrase de 4 mots rigolos avec un chiffre et un symbole multiplie les combinaisons par milliards tout en restant facile à retenir pour un enfant de 9 ans.',
    bridgeNote: 'À prolonger sur Interland (La Tour aux Trésors) et CyberSprinters.',
    icon: KeyRound,
  },
  {
    id: 'phishing',
    shortTitle: 'Anti-Phishing',
    fullTitle: 'Détective Anti-Phishing',
    conceptTitle: 'Reconnaître l’ingénierie sociale',
    conceptBody:
      'Même les meilleurs ordinateurs peuvent être piégés si un humain clique trop vite. L’urgence (« vite avant 5 min »), la peur (« compte supprimé ») et les cadeaux impossibles sont les 3 signaux d’alerte universels.',
    bridgeNote: 'À prolonger sur Interland (La Rivière de la Réalité).',
    icon: MailWarning,
  },
  {
    id: 'cipher',
    shortTitle: 'Roue de César',
    fullTitle: 'Cryptographie — Roue de César',
    conceptTitle: 'L’ancêtre du chiffrement moderne',
    conceptBody:
      'Quand tu envoies un message sur un site HTTPS, ton navigateur le chiffre pour qu’un inconnu sur le Wi-Fi ne puisse pas le lire. Le code de César montre simplement comment une clé transforme un texte clair en secret.',
    bridgeNote: 'À prolonger sur Scratch (fiche projet « Machine à chiffrer ») puis PicoCTF.',
    icon: RefreshCw,
  },
  {
    id: 'firewall',
    shortTitle: 'Pare-feu Blocs',
    fullTitle: 'Pare-feu en blocs logiques',
    conceptTitle: 'Penser en règles SI… ALORS',
    conceptBody:
      'Un pare-feu protège un réseau en appliquant des règles logiques strictes sur chaque paquet qui arrive. Si la règle est trop faible, un virus passe ; si elle est trop stricte, les fichiers utiles sont bloqués.',
    bridgeNote: 'À prolonger sur Code.org, Scratch, puis Roblox Studio (sécurité serveur).',
    icon: ShieldCheck,
  },
  {
    id: 'ctf',
    shortTitle: 'CTF Junior',
    fullTitle: 'Mini CTF Junior (HTML & Binaire)',
    conceptTitle: 'L’esprit Capture The Flag dès 9 ans',
    conceptBody:
      'Dans les compétitions comme PicoCTF ou HackTheBox, on cherche des indices cachés dans le code source d’une page, dans des fichiers ou dans du binaire. Ici, ton fils découvre cette démarche en version douce et guidée.',
    bridgeNote: 'Passerelle idéale entre Code.org / Scratch et PicoCTF au collège.',
    icon: Flag,
  },
  {
    id: 'https',
    shortTitle: 'HTTP vs HTTPS',
    fullTitle: 'Voyage réseau HTTP vs HTTPS',
    conceptTitle: 'À quoi sert le cadenas sur Internet',
    conceptBody:
      'Sur un réseau Wi-Fi public (train, hôtel, café), tout ce qui circule en HTTP ressemble à une carte postale ouverte. Le protocole HTTPS enferme les données dans un tunnel chiffré que seul le serveur final peut ouvrir.',
    bridgeNote: 'À prolonger avec le jeu sans écran « L’enveloppe ouverte ou fermée ».',
    icon: GlobeLock,
  },
  {
    id: 'terminal',
    shortTitle: 'Mini-Terminal',
    fullTitle: 'Initiation Linux — Mini-Terminal',
    conceptTitle: 'Parler directement à l’ordinateur',
    conceptBody:
      'En cybersécurité, on utilise très souvent la ligne de commande (Linux) pour explorer des dossiers et lire des fichiers rapidement. Maîtriser ls, cd et cat dès maintenant démystifie totalement le futur passage vers TryHackMe et HackTheBox.',
    bridgeNote: 'Préparation directe pour PicoCTF Webshell, TryHackMe et HackTheBox Academy.',
    icon: Terminal,
  },
  {
    id: 'photo',
    shortTitle: 'Photo & EXIF',
    fullTitle: 'Vie privée — Métadonnées photo (EXIF)',
    conceptTitle: 'Ce qu’une photo raconte sans qu’on le voie',
    conceptBody:
      'Les smartphones ajoutent souvent des informations invisibles (métadonnées EXIF) dans chaque photo : heure exacte, modèle de téléphone et parfois coordonnées GPS. Nettoyer ou renommer ses images protège sa vie privée.',
    bridgeNote: 'À prolonger avec la checklist parentale et Interland (Montagne de la Sagesse).',
    icon: Camera,
  },
  {
    id: 'bugbounty',
    shortTitle: 'Faille du jeu',
    fullTitle: 'Mini Bug Bounty — Réparer une faille',
    conceptTitle: 'Tester les cas limites pour mieux protéger',
    conceptBody:
      'Les vrais experts en sécurité vérifient toujours ce qu’un programme fait face à une entrée inattendue (comme un nombre négatif). Signaler le bug puis corriger la règle côté serveur, c’est le cœur du hacking éthique.',
    bridgeNote: 'À prolonger dans Roblox Studio (fiche projet « Porte anti-triche côté serveur »).',
    icon: Bug,
  },
];

export function MiniLabSection({
  activeLab,
  onSelectLab,
  completedLabs,
  onCompleteLab,
}: MiniLabSectionProps) {
  const currentMeta = LAB_META.find((m) => m.id === activeLab) ?? LAB_META[0];

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#168061] tracking-wide">
            Bac à sable interactif · Jouable immédiatement sans compte
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#132620]">
            Le Mini-Labo pour essayer ensemble dès maintenant
          </h1>
          <p className="mt-2 text-sm text-[#5A6E66] leading-relaxed">
            Neuf mini-défis progressifs conçus pour un enfant de 9 ans : des bons réflexes jusqu’au
            mini-terminal Linux, aux métadonnées photo et au bug bounty éthique.
          </p>
        </div>

        <div className="text-sm font-medium text-[#5A6E66] tabular-nums">
          Défis réussis :{' '}
          <strong className="text-[#168061]">
            {completedLabs.length} / {LAB_META.length}
          </strong>
        </div>
      </div>

      {/* 9 Mission Selector Grid */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
        role="tablist"
        aria-label="Choisir une mission du Mini-Labo"
      >
        {LAB_META.map((lab, index) => {
          const Icon = lab.icon;
          const isSelected = activeLab === lab.id;
          const isDone = completedLabs.includes(lab.id);

          return (
            <button
              key={lab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectLab(lab.id)}
              className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                isSelected
                  ? 'bg-[#168061] border-[#168061] text-white'
                  : 'bg-white border-[#E2ECE7] text-[#132620] hover:bg-[#F5FAF7] hover:border-[#B6D9CA]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#D6EFE3]' : 'text-[#168061]'}`}
                  aria-hidden="true"
                />
                <span className="text-xs sm:text-sm font-semibold truncate">
                  {index + 1}. {lab.shortTitle}
                </span>
              </div>
              {isDone && (
                <span
                  className={`inline-flex items-center shrink-0 ${
                    isSelected ? 'text-[#D6EFE3]' : 'text-[#168061]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sr-only">Réussi</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Educational Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7">
          {activeLab === 'password' && (
            <PasswordLab
              isCompleted={completedLabs.includes('password')}
              onComplete={() => onCompleteLab('password')}
            />
          )}
          {activeLab === 'phishing' && (
            <PhishingLab
              isCompleted={completedLabs.includes('phishing')}
              onComplete={() => onCompleteLab('phishing')}
            />
          )}
          {activeLab === 'cipher' && (
            <CipherLab
              isCompleted={completedLabs.includes('cipher')}
              onComplete={() => onCompleteLab('cipher')}
            />
          )}
          {activeLab === 'firewall' && (
            <FirewallLab
              isCompleted={completedLabs.includes('firewall')}
              onComplete={() => onCompleteLab('firewall')}
            />
          )}
          {activeLab === 'ctf' && (
            <CtfJuniorLab
              isCompleted={completedLabs.includes('ctf')}
              onComplete={() => onCompleteLab('ctf')}
            />
          )}
          {activeLab === 'https' && (
            <HttpsJourneyLab
              isCompleted={completedLabs.includes('https')}
              onComplete={() => onCompleteLab('https')}
            />
          )}
          {activeLab === 'terminal' && (
            <TerminalLab
              isCompleted={completedLabs.includes('terminal')}
              onComplete={() => onCompleteLab('terminal')}
            />
          )}
          {activeLab === 'photo' && (
            <PhotoPrivacyLab
              isCompleted={completedLabs.includes('photo')}
              onComplete={() => onCompleteLab('photo')}
            />
          )}
          {activeLab === 'bugbounty' && (
            <BugBountyLab
              isCompleted={completedLabs.includes('bugbounty')}
              onComplete={() => onCompleteLab('bugbounty')}
            />
          )}
        </div>

        {/* Right Concept Deck */}
        <aside className="lg:col-span-4 bg-white border border-[#E2ECE7] rounded-2xl p-6 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#168061]">Le secret du cyber-détective</p>
            <h2 className="mt-2 text-lg font-bold text-[#132620]">{currentMeta.conceptTitle}</h2>
            <p className="mt-2 text-sm text-[#5A6E66] leading-relaxed">
              {currentMeta.conceptBody}
            </p>
          </div>

          <div className="pt-5 border-t border-[#EDF3EF]">
            <p className="text-xs font-semibold text-[#132620]">Pont vers les plateformes</p>
            <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
              {currentMeta.bridgeNote}
            </p>
          </div>

          <div className="pt-5 border-t border-[#EDF3EF]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#132620]">
              <span>Tableau des défis</span>
              <span className="tabular-nums text-[#5A6E66]">
                {completedLabs.length} / {LAB_META.length}
              </span>
            </div>
            <ul className="mt-3 space-y-1.5">
              {LAB_META.map((item) => {
                const done = completedLabs.includes(item.id);
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs py-1"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectLab(item.id)}
                      className={`text-left font-medium cursor-pointer ${
                        activeLab === item.id
                          ? 'text-[#168061] font-semibold'
                          : 'text-[#2A3E36] hover:text-[#168061]'
                      }`}
                    >
                      {item.shortTitle}
                    </button>
                    <span
                      className={`font-medium tabular-nums ${
                        done ? 'text-[#168061]' : 'text-[#89A096]'
                      }`}
                    >
                      {done ? 'Réussi' : 'À faire'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
