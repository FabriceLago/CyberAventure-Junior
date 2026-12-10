import type { LabId } from '../components/MiniLabSection';

export interface SpecialtyBadge {
  id: string;
  title: string;
  description: string;
  requirementLabel: string;
  isEarned: (completedLabs: LabId[], checkedCharterIds: string[]) => boolean;
}

export const SPECIALTY_BADGES: SpecialtyBadge[] = [
  {
    id: 'badge-shield',
    title: 'Gardien des Mots de Passe',
    description: 'Sait fabriquer une phrase de passe incassable et activer un code 2FA.',
    requirementLabel: 'Défis Mots de passe + Code 2FA',
    isEarned: (labs) => labs.includes('password') && labs.includes('twofactor'),
  },
  {
    id: 'badge-detective',
    title: 'Œil de Lynx Anti-Pièges',
    description: 'Démasque les faux e-mails de phishing et lit les adresses web comme un pro.',
    requirementLabel: 'Défis Anti-Phishing + Inspecteur URL',
    isEarned: (labs) => labs.includes('phishing') && labs.includes('url'),
  },
  {
    id: 'badge-privacy',
    title: 'Protecteur de Vie Privée',
    description: 'Sait nettoyer les infos cachées d’une photo et choisir un pseudo malin.',
    requirementLabel: 'Défis Photo EXIF + Pseudo & Avatar',
    isEarned: (labs) => labs.includes('photo') && labs.includes('avatar'),
  },
  {
    id: 'badge-tablet',
    title: 'Pilote Tablette & Wi-Fi',
    description: 'Trie les autorisations d’applis et évite les pièges du Wi-Fi public.',
    requirementLabel: 'Défis Permissions + Wi-Fi du Café',
    isEarned: (labs) => labs.includes('permissions') && labs.includes('wifi'),
  },
  {
    id: 'badge-critical',
    title: 'Esprit Critique Junior',
    description: 'Vérifie les QR codes avant de scanner et repère les fausses infos truquées.',
    requirementLabel: 'Défis QR Code + Vrai ou Truqué',
    isEarned: (labs) => labs.includes('qrcode') && labs.includes('fakevsreal'),
  },
  {
    id: 'badge-story',
    title: 'Héros de l’École & Secours',
    description: 'A sauvé la fête de l’école et mis ses précieux fichiers à l’abri hors-ligne.',
    requirementLabel: 'Défis Sauve l’École + Coffre de Secours',
    isEarned: (labs) => labs.includes('story') && labs.includes('backup'),
  },
  {
    id: 'badge-crypto',
    title: 'Apprenti Cryptographe',
    description: 'Maîtrise le décalage de César et le tunnel chiffré HTTPS.',
    requirementLabel: 'Défis Roue de César + Cadenas HTTPS',
    isEarned: (labs) => labs.includes('cipher') && labs.includes('https'),
  },
  {
    id: 'badge-secret-agent',
    title: 'Maître des Empreintes & Pixels',
    description: 'Comprend les empreintes SHA-256 et les messages cachés dans une image.',
    requirementLabel: 'Défis SHA-256 + Stéganographie',
    isEarned: (labs) => labs.includes('sha256') && labs.includes('stego'),
  },
  {
    id: 'badge-defender',
    title: 'Défenseur du Code',
    description: 'Programme un pare-feu en blocs et répare une faille de jeu sans tricher.',
    requirementLabel: 'Défis Pare-feu + Bug Bounty',
    isEarned: (labs) => labs.includes('firewall') && labs.includes('bugbounty'),
  },
  {
    id: 'badge-terminal',
    title: 'Explorateur Linux & CTF',
    description: 'Navigue dans un terminal Linux et trouve son premier drapeau CTF.',
    requirementLabel: 'Défis Mini-Terminal + CTF Junior',
    isEarned: (labs) => labs.includes('terminal') && labs.includes('ctf'),
  },
  {
    id: 'badge-binary-cookies',
    title: 'Codeur Binaire & Vie Privée',
    description: 'Décode des images en 0 et 1 et déjoue les bannières de cookies trompeuses.',
    requirementLabel: 'Défis Pixel Art Binaire + Piège des Cookies',
    isEarned: (labs) => labs.includes('binary') && labs.includes('cookies'),
  },
  {
    id: 'badge-moderator-ethics',
    title: 'Super-Modérateur Éthique',
    description: 'Protège un chat de jeu avec bienveillance et adhère aux 5 règles éthiques.',
    requirementLabel: 'Défi Super-Modérateur + 5 règles de la Charte',
    isEarned: (labs, charter) => labs.includes('moderator') && charter.length >= 5,
  },
];
