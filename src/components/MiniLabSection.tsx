import { useState } from 'react';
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
  Fingerprint,
  ImageDown,
  Smartphone,
  Link2,
  SlidersHorizontal,
  Wifi,
  QrCode,
  SearchCheck,
  BookOpenCheck,
  UserRound,
  HardDriveDownload,
  Cookie,
  Grid3X3,
  MessageSquareWarning,
  Home,
  Newspaper,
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
import { Sha256Lab } from './labs/Sha256Lab';
import { StegoLab } from './labs/StegoLab';
import { TwoFactorLab } from './labs/TwoFactorLab';
import { UrlInspectorLab } from './labs/UrlInspectorLab';
import { PermissionsLab } from './labs/PermissionsLab';
import { WifiCafeLab } from './labs/WifiCafeLab';
import { QrCodeLab } from './labs/QrCodeLab';
import { FakeVsRealLab } from './labs/FakeVsRealLab';
import { StoryMissionLab } from './labs/StoryMissionLab';
import { AvatarPseudoLab } from './labs/AvatarPseudoLab';
import { BackupVaultLab } from './labs/BackupVaultLab';
import { CookieTrapLab } from './labs/CookieTrapLab';
import { BinaryPixelLab } from './labs/BinaryPixelLab';
import { ChatModeratorLab } from './labs/ChatModeratorLab';
import { SmartHomeLab } from './labs/SmartHomeLab';
import { InfoIntoxLab } from './labs/InfoIntoxLab';

export type LabId =
  | 'password'
  | 'phishing'
  | 'cipher'
  | 'firewall'
  | 'ctf'
  | 'https'
  | 'terminal'
  | 'photo'
  | 'bugbounty'
  | 'sha256'
  | 'stego'
  | 'twofactor'
  | 'url'
  | 'permissions'
  | 'wifi'
  | 'qrcode'
  | 'fakevsreal'
  | 'story'
  | 'avatar'
  | 'backup'
  | 'cookies'
  | 'binary'
  | 'moderator'
  | 'smarthome'
  | 'infointox';

export type LabCategory = 'reflexes' | 'crypto' | 'code';

interface MiniLabSectionProps {
  activeLab: LabId;
  onSelectLab: (id: LabId) => void;
  completedLabs: LabId[];
  onCompleteLab: (id: LabId) => void;
}

export const LAB_META: {
  id: LabId;
  category: LabCategory;
  shortTitle: string;
  fullTitle: string;
  conceptTitle: string;
  conceptBody: string;
  bridgeNote: string;
  icon: typeof KeyRound;
}[] = [
  {
    id: 'password',
    category: 'reflexes',
    shortTitle: 'Mots de passe',
    fullTitle: 'Coffre à mots de passe (Entropie N^L)',
    conceptTitle: 'Pourquoi la longueur bat la complexité',
    conceptBody:
      'Un robot teste des milliards de mots courts par seconde. Chaque caractère ajouté multiplie mathématiquement le nombre de combinaisons (N^L) tout en restant facile à retenir sous forme de phrase rigolote.',
    bridgeNote: 'À prolonger sur Interland (La Tour aux Trésors) et CyberSprinters.',
    icon: KeyRound,
  },
  {
    id: 'phishing',
    category: 'reflexes',
    shortTitle: 'Anti-Phishing',
    fullTitle: 'Détective Anti-Phishing',
    conceptTitle: 'Reconnaître l’ingénierie sociale',
    conceptBody:
      'Même les meilleurs ordinateurs peuvent être piégés si un humain clique trop vite. L’urgence (« vite avant 5 min »), la peur (« compte supprimé ») et les cadeaux impossibles sont les 3 signaux d’alerte universels.',
    bridgeNote: 'À prolonger sur Interland (La Rivière de la Réalité).',
    icon: MailWarning,
  },
  {
    id: 'url',
    category: 'reflexes',
    shortTitle: 'Inspecteur URL',
    fullTitle: 'Inspecteur d’URL & Faux sites',
    conceptTitle: 'Lire une adresse web avant le premier /',
    conceptBody:
      'Les faux sites imitent les vrais noms en remplaçant une lettre par un chiffre (r0blox.com) ou en cachant leur vrai domaine à la fin (scratch.mit.edu.cadeau.xyz). Le vrai propriétaire est toujours juste avant le premier « / ».',
    bridgeNote: 'Réflexe essentiel avant de cliquer sur un lien dans un jeu ou une vidéo.',
    icon: Link2,
  },
  {
    id: 'twofactor',
    category: 'reflexes',
    shortTitle: 'Code 2FA',
    fullTitle: 'Double Authentification (2FA TOTP)',
    conceptTitle: 'Une clé + un code temporaire qui change',
    conceptBody:
      'Avec la double authentification, connaître le mot de passe ne suffit plus. Le serveur exige aussi un code temporaire à 6 chiffres renouvelé toutes les 30 secondes sur le téléphone du parent.',
    bridgeNote: 'À activer en vrai sur les comptes de jeu grâce à la checklist maison.',
    icon: Smartphone,
  },
  {
    id: 'photo',
    category: 'reflexes',
    shortTitle: 'Photo & EXIF',
    fullTitle: 'Vie privée — Métadonnées photo (EXIF)',
    conceptTitle: 'Ce qu’une photo raconte sans qu’on le voie',
    conceptBody:
      'Les smartphones ajoutent souvent des informations invisibles (métadonnées EXIF) dans chaque photo : heure exacte, modèle de téléphone et parfois coordonnées GPS. Nettoyer ses images protège sa vie privée.',
    bridgeNote: 'Testez aussi l’onglet « Tester une vraie photo » 100 % en local.',
    icon: Camera,
  },
  {
    id: 'cipher',
    category: 'crypto',
    shortTitle: 'Roue de César',
    fullTitle: 'Cryptographie — Roue de César',
    conceptTitle: 'L’ancêtre du chiffrement moderne',
    conceptBody:
      'Le code de César transforme chaque lettre en la décalant dans l’alphabet. C’est la première étape idéale pour comprendre comment une clé transforme un texte clair en message secret.',
    bridgeNote: 'À prolonger sur Scratch (fiche projet « Machine à chiffrer ») puis PicoCTF.',
    icon: RefreshCw,
  },
  {
    id: 'https',
    category: 'crypto',
    shortTitle: 'HTTP vs HTTPS',
    fullTitle: 'Voyage réseau — Vrai AES-GCM 256',
    conceptTitle: 'Un vrai tunnel chiffré sur le Wi-Fi',
    conceptBody:
      'En HTTP, tout circule comme une carte postale ouverte. En HTTPS, ton navigateur chiffre chaque paquet avec AES-GCM et un vecteur aléatoire (IV) qui rend chaque envoi différent et illisible.',
    bridgeNote: 'À prolonger avec le jeu sans écran « L’enveloppe ouverte ou fermée ».',
    icon: GlobeLock,
  },
  {
    id: 'sha256',
    category: 'crypto',
    shortTitle: 'Empreinte SHA-256',
    fullTitle: 'Empreinte cryptographique SHA-256',
    conceptTitle: 'L’effet avalanche et l’intégrité',
    conceptBody:
      'Un hachage SHA-256 fabrique une empreinte unique de 64 caractères pour n’importe quel fichier. Modifier un seul caractère change toute l’empreinte — impossible de trafiquer un jeu discrètement !',
    bridgeNote: 'Utilisé partout en cybersécurité pour vérifier les téléchargements et mots de passe.',
    icon: Fingerprint,
  },
  {
    id: 'stego',
    category: 'crypto',
    shortTitle: 'Stéganographie',
    fullTitle: 'Stéganographie réelle dans un PNG',
    conceptTitle: 'Cacher un message dans des pixels invisibles',
    conceptBody:
      'En modifiant le tout dernier bit (LSB) des couleurs rouge, vert et bleu de chaque pixel, on peut glisser un texte entier dans un PNG sans que l’œil humain ne remarque la moindre différence.',
    bridgeNote: 'Grand classique des énigmes de PicoCTF et des chasses au trésor numériques.',
    icon: ImageDown,
  },
  {
    id: 'firewall',
    category: 'code',
    shortTitle: 'Pare-feu Blocs',
    fullTitle: 'Pare-feu en blocs logiques',
    conceptTitle: 'Penser en règles SI… ALORS',
    conceptBody:
      'Un pare-feu protège un réseau en appliquant des règles logiques strictes sur chaque paquet qui arrive. Si la règle est trop faible, un virus passe ; si elle est trop stricte, les devoirs sont bloqués.',
    bridgeNote: 'À prolonger sur Code.org, Scratch, puis Roblox Studio.',
    icon: ShieldCheck,
  },
  {
    id: 'ctf',
    category: 'code',
    shortTitle: 'CTF Junior',
    fullTitle: 'Mini CTF Junior (HTML & Binaire)',
    conceptTitle: 'L’esprit Capture The Flag dès 9 ans',
    conceptBody:
      'Dans les compétitions comme PicoCTF ou HackTheBox, on cherche des indices cachés dans le code source d’une page ou dans du binaire. Ici, ton fils découvre cette démarche en version guidée.',
    bridgeNote: 'Passerelle idéale entre Code.org / Scratch et PicoCTF au collège.',
    icon: Flag,
  },
  {
    id: 'terminal',
    category: 'code',
    shortTitle: 'Mini-Terminal',
    fullTitle: 'Initiation Linux — Mini-Terminal',
    conceptTitle: 'Parler directement à l’ordinateur',
    conceptBody:
      'En cybersécurité, on utilise très souvent la ligne de commande Linux (ls, cd, cat) pour explorer des dossiers rapidement. S’y habituer en jouant facilite grandement TryHackMe et HackTheBox plus tard.',
    bridgeNote: 'Préparation directe pour PicoCTF Webshell, TryHackMe et HackTheBox Academy.',
    icon: Terminal,
  },
  {
    id: 'bugbounty',
    category: 'code',
    shortTitle: 'Faille du jeu',
    fullTitle: 'Mini Bug Bounty — Réparer une faille',
    conceptTitle: 'Tester les cas limites pour mieux protéger',
    conceptBody:
      'Les experts en sécurité vérifient ce qu’un programme fait face à une entrée inattendue (comme un nombre négatif). Signaler le bug puis corriger la règle côté serveur, c’est le cœur du hacking éthique.',
    bridgeNote: 'À prolonger dans Roblox Studio (fiche projet « Porte anti-triche côté serveur »).',
    icon: Bug,
  },
  {
    id: 'permissions',
    category: 'reflexes',
    shortTitle: 'Permissions applis',
    fullTitle: 'La Lampe Torche Espionne (Permissions)',
    conceptTitle: 'Le principe du moindre privilège',
    conceptBody:
      'Une application ne doit recevoir que les accès strictement nécessaires à son rôle. Si une lampe torche ou un jeu solo réclame les contacts ou le GPS, il faut dire Non !',
    bridgeNote: 'À vérifier en vrai ensemble sur la tablette ou le téléphone familial.',
    icon: SlidersHorizontal,
  },
  {
    id: 'wifi',
    category: 'reflexes',
    shortTitle: 'Wi-Fi public',
    fullTitle: 'Le Café Piégé (Wi-Fi public & écoute)',
    conceptTitle: 'Pourquoi un Wi-Fi ouvert est comme une place publique',
    conceptBody:
      'Sur un réseau sans mot de passe (café, gare, hôtel), les données sans cadenas HTTPS peuvent être lues par un voisin. Toujours privilégier un réseau WPA2/WPA3 et HTTPS.',
    bridgeNote: 'Complément concret du labo HTTP vs HTTPS et du jeu sans écran.',
    icon: Wifi,
  },
  {
    id: 'qrcode',
    category: 'reflexes',
    shortTitle: 'Chasse QR Codes',
    fullTitle: 'Chasse aux QR Codes & Générateur réel',
    conceptTitle: 'Toujours lire le lien caché dans un QR code',
    conceptBody:
      'Un QR code ne dit pas où il mène avant de le pointer : certains pirates collent un faux autocollant sur une vraie affiche (« Quishing »). L’aperçu du lien évite le piège.',
    bridgeNote: 'Utilise l’onglet créateur pour organiser une vraie chasse au trésor à la maison !',
    icon: QrCode,
  },
  {
    id: 'fakevsreal',
    category: 'reflexes',
    shortTitle: 'Vrai ou Truqué ?',
    fullTitle: 'Vrai ou Truqué ? (Esprit critique & IA)',
    conceptTitle: 'Observer les détails avant de croire ou cliquer',
    conceptBody:
      'Faux concours Robux, images générées par IA avec des détails bizarres ou voix imitées : prendre 10 secondes pour examiner la source et les indices protège contre presque toutes les ruses.',
    bridgeNote: 'À prolonger sur Interland (La Rivière de la Réalité) et en famille.',
    icon: SearchCheck,
  },
  {
    id: 'story',
    category: 'reflexes',
    shortTitle: 'Sauve l’École !',
    fullTitle: 'Aventure interactive — Mission : Sauve l’École !',
    conceptTitle: 'Réunir tous ses réflexes dans une histoire',
    conceptBody:
      'Dans la vraie vie, les pièges arrivent souvent les uns après les autres : pop-up piégée, faux site, mot de passe trop simple, message d’un inconnu. Savoir garder son calme à chaque étape fait toute la différence.',
    bridgeNote: 'Idéal à lire à deux (parent + enfant) comme un livre dont tu es le héros !',
    icon: BookOpenCheck,
  },
  {
    id: 'avatar',
    category: 'reflexes',
    shortTitle: 'Pseudo & Avatar',
    fullTitle: 'Fabrique de Pseudo & Avatar Invincible PNG',
    conceptTitle: 'Protéger son identité dans les jeux en ligne',
    conceptBody:
      'Un bon pseudo ne révèle jamais ton prénom, ton année de naissance, ta ville ou ton école. Associer un pseudo rigolo à un avatar dessiné au lieu d’une vraie photo te rend invisible pour les inconnus.',
    bridgeNote: 'Télécharge ton avatar en vrai fichier PNG pour Scratch, Code.org ou Roblox.',
    icon: UserRound,
  },
  {
    id: 'backup',
    category: 'reflexes',
    shortTitle: 'Coffre de Secours',
    fullTitle: 'Le Jeu du Coffre de Secours (Sauvegarde hors-ligne)',
    conceptTitle: 'La règle magique contre les rançongiciels',
    conceptBody:
      'Un virus farceur (rançongiciel) bloque les fichiers de l’ordinateur pour demander une rançon. Si tu as copié tes trésors sur une clé USB débranchée hors-ligne, tu restaures tout gratuitement en un clic !',
    bridgeNote: 'Réflexe d’expert (règle 3-2-1) à appliquer sur les projets Scratch et photos de famille.',
    icon: HardDriveDownload,
  },
  {
    id: 'cookies',
    category: 'reflexes',
    shortTitle: 'Piège Cookies',
    fullTitle: 'Le Piège des Cookies (Bannières & Dark patterns)',
    conceptTitle: 'Déjouer les boutons géants « Tout accepter »',
    conceptBody:
      'Certains sites utilisent des pièges visuels (dark patterns) pour t’inciter à accepter des traceurs publicitaires. Chercher le bouton « Refuser » ou « Continuer sans accepter » protège ta vie privée.',
    bridgeNote: 'À pratiquer en vrai avec un parent sur les sites de jeux ou de coloriages.',
    icon: Cookie,
  },
  {
    id: 'binary',
    category: 'code',
    shortTitle: 'Pixel Binaire',
    fullTitle: 'Pixel Art & Code Binaire (0 et 1)',
    conceptTitle: 'Comment l’ordinateur stocke images et lettres',
    conceptBody:
      'Une puce électronique ne connaît que deux états : courant éteint (0) et courant allumé (1). En regroupant 8 bits (1 octet), on peut coder n’importe quelle lettre ou pixel d’écran.',
    bridgeNote: 'Passerelle idéale entre les maths de CM1, le dessin Pixel Art et les CTF.',
    icon: Grid3X3,
  },
  {
    id: 'moderator',
    category: 'reflexes',
    shortTitle: 'Super-Modérateur',
    fullTitle: 'L’Écran du Super-Modérateur (Chat en ligne)',
    conceptTitle: 'Bloquer, Signaler, Couper le micro, Prévenir',
    conceptBody:
      'Dans un jeu en ligne, on ne répond jamais aux moqueries et on ne donne jamais son école ou sa ville. Les boutons Bloquer, Signaler et Mute existent pour garder des parties sereines.',
    bridgeNote: 'À prolonger sur Interland (Le Royaume de la Bienveillance) et Roblox.',
    icon: MessageSquareWarning,
  },
  {
    id: 'smarthome',
    category: 'reflexes',
    shortTitle: 'Maison Connectée',
    fullTitle: 'La Maison Connectée interactive (6 objets à sécuriser)',
    conceptTitle: 'Chaque appareil Wi-Fi est une porte sur la maison',
    conceptBody:
      'Box Wi-Fi, console, enceinte vocale, webcam, tablette ou montre : tous ces objets parlent à Internet. Un bon mot de passe, des mises à jour régulières et un cache-caméra ferment toutes les fenêtres aux curieux.',
    bridgeNote: 'À prolonger en vrai dans le salon grâce à la checklist sécurité maison.',
    icon: Home,
  },
  {
    id: 'infointox',
    category: 'reflexes',
    shortTitle: 'Info ou Intox ?',
    fullTitle: 'Détective « Info ou Intox ? » (3 réflexes vérificateurs)',
    conceptTitle: 'Qui parle ? Où ça mène ? Est-ce pressé ?',
    conceptBody:
      'Avant de croire une nouvelle incroyable ou de la partager à ses amis, un cyber-détective vérifie toujours 3 indices : la source officielle, la vraie adresse du lien et l’absence de panique artificielle.',
    bridgeNote: 'À prolonger avec le labo Vrai ou Truqué ? et Interland (Rivière de la Réalité).',
    icon: Newspaper,
  },
];

const LAB_FILTER_TABS: { id: 'all' | LabCategory; label: string }[] = [
  { id: 'all', label: `Tous (${LAB_META.length})` },
  {
    id: 'reflexes',
    label: `Réflexes & Web (${LAB_META.filter((l) => l.category === 'reflexes').length})`,
  },
  {
    id: 'crypto',
    label: `Crypto & Secrets (${LAB_META.filter((l) => l.category === 'crypto').length})`,
  },
  {
    id: 'code',
    label: `Code & Linux (${LAB_META.filter((l) => l.category === 'code').length})`,
  },
];

export function MiniLabSection({
  activeLab,
  onSelectLab,
  completedLabs,
  onCompleteLab,
}: MiniLabSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | LabCategory>('all');
  const currentMeta = LAB_META.find((m) => m.id === activeLab) ?? LAB_META[0];

  const visibleLabs =
    categoryFilter === 'all'
      ? LAB_META
      : LAB_META.filter((lab) => lab.category === categoryFilter);

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#168061] tracking-wide">
            Bac à sable réel · Web Crypto, LSB PNG, EXIF &amp; Linux local
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#132620]">
            Le Mini-Labo ({LAB_META.length} défis interactifs)
          </h1>
          <p className="mt-2 text-sm text-[#5A6E66] leading-relaxed">
            Vingt-cinq mini-défis progressifs 100 % locaux dans le navigateur : maison connectée
            interactive, détective info ou intox, aventure interactive, piège des cookies, pixel art
            binaire 0/1, AES-GCM, SHA-256, stéganographie et terminal Linux.
          </p>
        </div>

        <div className="text-sm font-medium text-[#5A6E66] tabular-nums">
          Défis réussis :{' '}
          <strong className="text-[#168061]">
            {completedLabs.length} / {LAB_META.length}
          </strong>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl"
        role="tablist"
        aria-label="Filtrer les défis par thème"
      >
        {LAB_FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={categoryFilter === tab.id}
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === tab.id
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Mission Selector Grid */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5"
        role="tablist"
        aria-label="Choisir une mission du Mini-Labo"
      >
        {visibleLabs.map((lab) => {
          const Icon = lab.icon;
          const isSelected = activeLab === lab.id;
          const isDone = completedLabs.includes(lab.id);
          const globalIndex = LAB_META.findIndex((item) => item.id === lab.id);

          return (
            <button
              key={lab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectLab(lab.id)}
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168061] ${
                isSelected
                  ? 'bg-[#168061] border-[#168061] text-white'
                  : 'bg-white border-[#E2ECE7] text-[#132620] hover:bg-[#F5FAF7] hover:border-[#B6D9CA]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#D6EFE3]' : 'text-[#168061]'}`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold truncate">
                  {globalIndex + 1}. {lab.shortTitle}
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
          {activeLab === 'url' && (
            <UrlInspectorLab
              isCompleted={completedLabs.includes('url')}
              onComplete={() => onCompleteLab('url')}
            />
          )}
          {activeLab === 'twofactor' && (
            <TwoFactorLab
              isCompleted={completedLabs.includes('twofactor')}
              onComplete={() => onCompleteLab('twofactor')}
            />
          )}
          {activeLab === 'photo' && (
            <PhotoPrivacyLab
              isCompleted={completedLabs.includes('photo')}
              onComplete={() => onCompleteLab('photo')}
            />
          )}
          {activeLab === 'cipher' && (
            <CipherLab
              isCompleted={completedLabs.includes('cipher')}
              onComplete={() => onCompleteLab('cipher')}
            />
          )}
          {activeLab === 'https' && (
            <HttpsJourneyLab
              isCompleted={completedLabs.includes('https')}
              onComplete={() => onCompleteLab('https')}
            />
          )}
          {activeLab === 'sha256' && (
            <Sha256Lab
              isCompleted={completedLabs.includes('sha256')}
              onComplete={() => onCompleteLab('sha256')}
            />
          )}
          {activeLab === 'stego' && (
            <StegoLab
              isCompleted={completedLabs.includes('stego')}
              onComplete={() => onCompleteLab('stego')}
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
          {activeLab === 'terminal' && (
            <TerminalLab
              isCompleted={completedLabs.includes('terminal')}
              onComplete={() => onCompleteLab('terminal')}
            />
          )}
          {activeLab === 'bugbounty' && (
            <BugBountyLab
              isCompleted={completedLabs.includes('bugbounty')}
              onComplete={() => onCompleteLab('bugbounty')}
            />
          )}
          {activeLab === 'permissions' && (
            <PermissionsLab
              isCompleted={completedLabs.includes('permissions')}
              onComplete={() => onCompleteLab('permissions')}
            />
          )}
          {activeLab === 'wifi' && (
            <WifiCafeLab
              isCompleted={completedLabs.includes('wifi')}
              onComplete={() => onCompleteLab('wifi')}
            />
          )}
          {activeLab === 'qrcode' && (
            <QrCodeLab
              isCompleted={completedLabs.includes('qrcode')}
              onComplete={() => onCompleteLab('qrcode')}
            />
          )}
          {activeLab === 'fakevsreal' && (
            <FakeVsRealLab
              isCompleted={completedLabs.includes('fakevsreal')}
              onComplete={() => onCompleteLab('fakevsreal')}
            />
          )}
          {activeLab === 'story' && (
            <StoryMissionLab
              isCompleted={completedLabs.includes('story')}
              onComplete={() => onCompleteLab('story')}
            />
          )}
          {activeLab === 'avatar' && (
            <AvatarPseudoLab
              isCompleted={completedLabs.includes('avatar')}
              onComplete={() => onCompleteLab('avatar')}
            />
          )}
          {activeLab === 'backup' && (
            <BackupVaultLab
              isCompleted={completedLabs.includes('backup')}
              onComplete={() => onCompleteLab('backup')}
            />
          )}
          {activeLab === 'cookies' && (
            <CookieTrapLab
              isCompleted={completedLabs.includes('cookies')}
              onComplete={() => onCompleteLab('cookies')}
            />
          )}
          {activeLab === 'binary' && (
            <BinaryPixelLab
              isCompleted={completedLabs.includes('binary')}
              onComplete={() => onCompleteLab('binary')}
            />
          )}
          {activeLab === 'moderator' && (
            <ChatModeratorLab
              isCompleted={completedLabs.includes('moderator')}
              onComplete={() => onCompleteLab('moderator')}
            />
          )}
          {activeLab === 'smarthome' && (
            <SmartHomeLab
              isCompleted={completedLabs.includes('smarthome')}
              onComplete={() => onCompleteLab('smarthome')}
            />
          )}
          {activeLab === 'infointox' && (
            <InfoIntoxLab
              isCompleted={completedLabs.includes('infointox')}
              onComplete={() => onCompleteLab('infointox')}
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
              <span>Tableau des {LAB_META.length} défis</span>
              <span className="tabular-nums text-[#5A6E66]">
                {completedLabs.length} / {LAB_META.length}
              </span>
            </div>
            <ul className="mt-3 space-y-1">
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
