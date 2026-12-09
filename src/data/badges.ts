import type { LabId } from '../components/MiniLabSection';
import { ETHICAL_CHARTER } from './cyberData';

export interface SpecialtyBadge {
  id: string;
  title: string;
  description: string;
  requirementLabel: string;
  isEarned: (completedLabs: LabId[], checkedCharterIds: string[]) => boolean;
}

export const SPECIALTY_BADGES: SpecialtyBadge[] = [
  {
    id: 'badge-lynx',
    title: 'Œil de Lynx',
    description: 'Repère les faux messages et les sosies de sites web en un clin d’œil.',
    requirementLabel: 'Anti-Phishing + Inspecteur d’URL',
    isEarned: (labs) => labs.includes('phishing') && labs.includes('url'),
  },
  {
    id: 'badge-crypto',
    title: 'Maître Crypto',
    description: 'Maîtrise le code de César, le chiffrement AES-GCM et les empreintes SHA-256.',
    requirementLabel: 'César + HTTPS + SHA-256',
    isEarned: (labs) =>
      labs.includes('cipher') && labs.includes('https') && labs.includes('sha256'),
  },
  {
    id: 'badge-agent',
    title: 'Agent Secret',
    description: 'Sait nettoyer les métadonnées photo et cacher un message dans un PNG.',
    requirementLabel: 'Photo EXIF + Stéganographie',
    isEarned: (labs) => labs.includes('photo') && labs.includes('stego'),
  },
  {
    id: 'badge-linux',
    title: 'Apprenti Linux',
    description: 'Explore déjà un terminal en ligne de commande et capture des drapeaux CTF.',
    requirementLabel: 'Mini-Terminal + CTF Junior',
    isEarned: (labs) => labs.includes('terminal') && labs.includes('ctf'),
  },
  {
    id: 'badge-server',
    title: 'Gardien du Serveur',
    description: 'Protège les réseaux par règles logiques et corrige les failles de jeu.',
    requirementLabel: 'Pare-feu Blocs + Faille du jeu',
    isEarned: (labs) => labs.includes('firewall') && labs.includes('bugbounty'),
  },
  {
    id: 'badge-ethics',
    title: 'Héros Éthique',
    description: 'Protège ses comptes avec mots de passe forts, 2FA et respecte la Charte.',
    requirementLabel: 'Mots de passe + 2FA + Charte signée',
    isEarned: (labs, charter) =>
      labs.includes('password') &&
      labs.includes('twofactor') &&
      charter.length === ETHICAL_CHARTER.length,
  },
  {
    id: 'badge-tablet',
    title: 'Gardien Tablette & Wi-Fi',
    description: 'Bloque les applis trop curieuses et choisit toujours un réseau Wi-Fi sûr.',
    requirementLabel: 'Permissions applis + Wi-Fi public',
    isEarned: (labs) => labs.includes('permissions') && labs.includes('wifi'),
  },
  {
    id: 'badge-truth',
    title: 'Détective Malin',
    description: 'Inspecte les QR codes cachés et démasque les faux concours ou images truquées.',
    requirementLabel: 'Chasse QR Codes + Vrai ou Truqué ?',
    isEarned: (labs) => labs.includes('qrcode') && labs.includes('fakevsreal'),
  },
];
