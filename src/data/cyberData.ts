import heroImg from '../assets/images/hero_cyber_adventure_1796676353024.jpg';
import islandsImg from '../assets/images/stage_islands_map_1796676352908.jpg';
import parentCoplayImg from '../assets/images/parent_child_coplay_1796676352842.jpg';

export const IMAGES = {
  hero: heroImg,
  islands: islandsImg,
  parentCoplay: parentCoplayImg,
};

export type PlatformCategory = 'reflexes' | 'logique' | 'code' | 'passerelle';

export interface PlatformItem {
  id: string;
  name: string;
  publisher: string;
  url: string;
  stageNumber: 1 | 2 | 3 | 4;
  category: PlatformCategory;
  categoryLabel: string;
  ageRange: string;
  pricing: string;
  language: string;
  format: string;
  shortPitch: string;
  cyberAngle: string;
  firstMission: string;
  parentTip: string;
}

export const PLATFORMS: PlatformItem[] = [
  {
    id: 'interland',
    name: 'Interland (Be Internet Awesome)',
    publisher: 'Google',
    url: 'https://beinternetawesome.withgoogle.com/fr_fr/interland',
    stageNumber: 1,
    category: 'reflexes',
    categoryLabel: 'Réflexes Cyber',
    ageRange: '8–12 ans',
    pricing: 'Gratuit',
    language: 'Français',
    format: 'Jeu navigateur sans compte',
    shortPitch:
      'Quatre royaumes ludiques pour déjouer le phishing, bâtir des mots de passe solides et rester bienveillant en ligne.',
    cyberAngle:
      'Pose tous les fondamentaux de l’hygiène numérique (ingénierie sociale, vie privée, mots de passe) dans un univers coloré et zéro stress.',
    firstMission:
      'Terminez ensemble « La Tour aux Trésors » puis « La Rivière de la Réalité » en lisant les indices à voix haute.',
    parentTip:
      'Aucun compte n’est requis : idéal dès la toute première séance pour lancer la discussion en famille.',
  },
  {
    id: 'cybersprinters',
    name: 'CyberSprinters',
    publisher: 'NCSC (Royaume-Uni)',
    url: 'https://www.ncsc.gov.uk/collection/cybersprinters',
    stageNumber: 1,
    category: 'reflexes',
    categoryLabel: 'Réflexes Cyber',
    ageRange: '7–11 ans',
    pricing: 'Gratuit',
    language: 'Anglais simple',
    format: 'Jeu d’arcade navigateur',
    shortPitch:
      'Un jeu de course rythmé où l’on bat des « Cybervillains » en répondant à des mini-quiz de sécurité.',
    cyberAngle:
      'Ancrage rapide des bons réflexes sur les mots de passe, les appareils partagés et les liens suspects.',
    firstMission:
      'Faites une course de 5 minutes en traduisant les petites questions ensemble : il adore battre son meilleur score !',
    parentTip:
      'Le vocabulaire anglais est très court (password, device, hacker) : un super tremplin en douceur pour la suite.',
  },
  {
    id: 'scratch',
    name: 'Scratch',
    publisher: 'MIT Media Lab',
    url: 'https://scratch.mit.edu/',
    stageNumber: 2,
    category: 'logique',
    categoryLabel: 'Logique & Blocs',
    ageRange: '8–14 ans',
    pricing: 'Gratuit',
    language: 'Français',
    format: 'Studio web & appli hors-ligne',
    shortPitch:
      'Le terrain de jeu mondial pour inventer ses propres jeux, coffres-forts et machines à coder des messages secrets avec des blocs.',
    cyberAngle:
      'Comprendre les boucles, les conditions SI/ALORS et les variables : c’est la base de toute logique de défense et d’algorithme.',
    firstMission:
      'Ouvrez la fiche « Coffre-fort à 3 essais » dans l’onglet Projets de l’Atelier et assemblez-la ensemble en 15 minutes.',
    parentTip:
      'Vous pouvez utiliser Scratch sans publier en ligne, ou enregistrer ses projets directement sur l’ordinateur.',
  },
  {
    id: 'codeorg',
    name: 'Code.org (Express & Heure de Code)',
    publisher: 'Code.org',
    url: 'https://studio.code.org/courses',
    stageNumber: 2,
    category: 'logique',
    categoryLabel: 'Logique & Blocs',
    ageRange: '8–13 ans',
    pricing: 'Gratuit',
    language: 'Français',
    format: 'Parcours guidé navigateur',
    shortPitch:
      'Des énigmes progressives (Minecraft, Star Wars, labyrinthes) pour apprivoiser la logique informatique pas à pas.',
    cyberAngle:
      'Entraîne la pensée algorithmique et le débogage méthodique : trouver pourquoi un programme ne fait pas ce qu’on attend.',
    firstMission:
      'Lancez une activité « Heure de Code — Minecraft » (12 niveaux) et demandez-lui d’expliquer sa solution au niveau 6.',
    parentTip:
      'Les petits indices visuels évitent tout blocage : laissez-le tester, se tromper et corriger lui-même.',
  },
  {
    id: 'codecombat',
    name: 'CodeCombat',
    publisher: 'CodeCombat',
    url: 'https://codecombat.com/',
    stageNumber: 3,
    category: 'code',
    categoryLabel: 'Code par le jeu',
    ageRange: '9–15 ans',
    pricing: 'Niveaux découverte gratuits',
    language: 'Français (code Python)',
    format: 'Jeu de rôle d’aventure',
    shortPitch:
      'Un donjon médiéval où ton héros avance, évite les pièges et ouvre les coffres en tapant de vraies commandes Python.',
    cyberAngle:
      'Passage en douceur des blocs vers Python, le langage numéro 1 utilisé par les professionnels de la cybersécurité.',
    firstMission:
      'Choisissez Python au démarrage et réussissez ensemble les 4 premiers niveaux du Donjon de Kithgard.',
    parentTip:
      'L’autocomplétion aide beaucoup au clavier à 9 ans : encouragez-le à prononcer les commandes à voix haute.',
  },
  {
    id: 'roblox-studio',
    name: 'Roblox Studio (Création Lua)',
    publisher: 'Roblox',
    url: 'https://create.roblox.com/',
    stageNumber: 3,
    category: 'code',
    categoryLabel: 'Code par le jeu',
    ageRange: '10–16 ans',
    pricing: 'Gratuit (PC/Mac)',
    language: 'Français / Anglais',
    format: 'Logiciel de création 3D',
    shortPitch:
      'Passer de joueur à créateur en construisant son propre parcours 3D et ses portes secrètes en script Lua.',
    cyberAngle:
      'Découvrir la différence entre ce que voit le joueur (client) et ce que vérifie le serveur — le cœur de la sécurité des jeux en ligne.',
    firstMission:
      'Testez le modèle « Obby » en mode privé (non publié) et ajoutez une porte qui ne s’ouvre qu’avec le bon code.',
    parentTip:
      'Gardez ses créations en mode privé au début et profitez-en pour activer le code PIN parental sur le compte Roblox.',
  },
  {
    id: 'passe-ton-hack',
    name: 'Passe Ton Hack d’Abord & Défis Juniors',
    publisher: 'COMCYBER / DGESCO',
    url: 'https://www.passetonhackdabord.fr/',
    stageNumber: 4,
    category: 'passerelle',
    categoryLabel: 'Passerelle CTF',
    ageRange: '12–17 ans',
    pricing: 'Gratuit',
    language: 'Français',
    format: 'Énigmes CTF pédagogiques',
    shortPitch:
      'Des enquêtes françaises encadrées (cryptographie, observation d’images, logique web) pensées pour les collégiens et lycéens.',
    cyberAngle:
      'Un pont francophone idéal entre les jeux de logique de primaire et les vrais challenges Capture The Flag.',
    firstMission:
      'À garder en ligne de mire pour le collège : parcourez ensemble les exemples d’énigmes de cryptographie.',
    parentTip:
      'Excellente source d’inspiration pour fabriquer de petites chasses au trésor papier à la maison.',
  },
  {
    id: 'picoctf',
    name: 'picoCTF (picoGym)',
    publisher: 'Carnegie Mellon University',
    url: 'https://picoctf.org/',
    stageNumber: 4,
    category: 'passerelle',
    categoryLabel: 'Passerelle CTF',
    ageRange: '12–18 ans',
    pricing: 'Gratuit',
    language: 'Anglais',
    format: 'Plateforme CTF éducative',
    shortPitch:
      'La référence mondiale des Capture The Flag débutants, créée par une université avec des indices progressifs.',
    cyberAngle:
      'Initiation structurée au terminal Linux, à la cryptographie, à la stéganographie et à l’inspection web.',
    firstMission:
      'Quand il maîtrisera les 23 défis du Mini-Labo et le terminal de base, testez ensemble 2 défis « General Skills » faciles.',
    parentTip:
      'Beaucoup plus accessible et guidé que HackTheBox : c’est la vraie marche intermédiaire dès 11–12 ans.',
  },
  {
    id: 'tryhackme',
    name: 'TryHackMe (Parcours Pre-Security)',
    publisher: 'TryHackMe',
    url: 'https://tryhackme.com/',
    stageNumber: 4,
    category: 'passerelle',
    categoryLabel: 'Passerelle CTF',
    ageRange: '13+ ans (accompagné)',
    pricing: 'Rooms gratuites + abonnement',
    language: 'Anglais',
    format: 'Laboratoires guidés navigateur',
    shortPitch:
      'Des salles interactives très illustrées pour apprendre comment fonctionne Internet, Linux et la défense réseau.',
    cyberAngle:
      'L’étape juste avant HackTheBox : tout est expliqué pas à pas avec des questions courtes à valider.',
    firstMission:
      'À ouvrir ensemble à l’entrée au collège en commençant par la salle « How The Web Works ».',
    parentTip:
      'Inutile de se presser à 9 ans : mieux vaut consolider la joie de créer et la curiosité d’abord.',
  },
];

export interface LearningStage {
  id: string;
  number: 1 | 2 | 3 | 4;
  ageRange: string;
  duration: string;
  title: string;
  subtitle: string;
  summary: string;
  keySkills: string[];
  platformIds: string[];
  weekendMission: string;
  milestones: { id: string; label: string }[];
}

export const LEARNING_STAGES: LearningStage[] = [
  {
    id: 'stage-1',
    number: 1,
    ageRange: '9 ans',
    duration: 'Mois 1 à 3',
    title: 'L’Île des Réflexes & du Bouclier',
    subtitle: 'Protéger ses secrets, repérer les pièges et garder son calme en ligne',
    summary:
      'On commence par le plus concret et le plus amusant : fabriquer des mots de passe costauds, démasquer les faux messages, comprendre les cookies et choisir un pseudo malin.',
    keySkills: [
      'Inventer une phrase de passe longue et facile à retenir',
      'Repérer les 3 indices d’un faux message (urgence, peur, cadeau trop beau)',
      'Protéger ses infos personnelles dans un chat de jeu',
      'Comprendre pourquoi on demande toujours à un parent avant de cliquer ou installer',
    ],
    platformIds: ['interland', 'cybersprinters'],
    weekendMission:
      'Faites ensemble « La Tour aux Trésors » sur Interland (15 min), puis inventez chacun un super pseudo de jeu qui ne dévoile ni prénom ni âge.',
    milestones: [
      { id: 'm1-interland', label: 'Finir un royaume sur Interland ensemble' },
      { id: 'm1-password', label: 'Réussir le défi Mots de passe du Mini-Labo' },
      { id: 'm1-pseudo', label: 'Choisir un pseudo malin sans prénom ni ville' },
    ],
  },
  {
    id: 'stage-2',
    number: 2,
    ageRange: '9–10 ans',
    duration: 'Mois 4 à 8',
    title: 'L’Île de la Logique & des Blocs',
    subtitle: 'Penser comme un inventeur d’algorithmes et de défenses',
    summary:
      'Avant d’écrire du code complexe, on assemble des blocs visuels : conditions SI… ALORS…, boucles et variables. Il comprend comment les machines prennent des décisions.',
    keySkills: [
      'Construire des règles de filtrage (pare-feu en blocs)',
      'Créer un mini-coffre-fort Scratch avec nombre d’essais limité',
      'Découvrir le code binaire (0 et 1) avec le pixel art',
      'Déboguer calmement quand un programme fait une bêtise',
    ],
    platformIds: ['scratch', 'codeorg'],
    weekendMission:
      'Créez le « Coffre-fort à 3 essais » sur Scratch grâce à la fiche guidée de l’Atelier, puis essayez de faire deviner le code secret au reste de la famille !',
    milestones: [
      { id: 'm2-firewall', label: 'Réussir le défi Pare-feu en blocs du Mini-Labo' },
      { id: 'm2-scratch', label: 'Créer son premier mini-projet sur Scratch' },
      { id: 'm2-codeorg', label: 'Terminer 10 niveaux sur Code.org' },
    ],
  },
  {
    id: 'stage-3',
    number: 3,
    ageRange: '10–12 ans',
    duration: 'Année suivante',
    title: 'L’Île du Vrai Code & des Secrets',
    subtitle: 'Taper ses premières lignes Python, Lua et comprendre les clés secrètes',
    summary:
      'Quand les blocs deviennent trop faciles, place aux vraies commandes ! En parallèle, il découvre la cryptographie, le cadenas HTTPS et la réparation de petites failles de jeux.',
    keySkills: [
      'Écrire ses premières commandes Python dans CodeCombat',
      'Chiffrer et déchiffrer un message avec la Roue de César',
      'Comprendre la différence entre client et serveur dans un jeu',
      'Sauvegarder ses propres créations en sécurité',
    ],
    platformIds: ['codecombat', 'roblox-studio'],
    weekendMission:
      'Envoyez-vous un mot secret codé avec la Roue de César en papier (du Kit A4), puis testez 3 niveaux Python de CodeCombat côte à côte.',
    milestones: [
      { id: 'm3-cipher', label: 'Réussir le défi Roue de César du Mini-Labo' },
      { id: 'm3-codecombat', label: 'Taper ses premières commandes Python sur CodeCombat' },
      { id: 'm3-creation', label: 'Enregistrer une création dans le Journal de bord' },
    ],
  },
  {
    id: 'stage-4',
    number: 4,
    ageRange: '12–14+ ans',
    duration: 'Cap Collège',
    title: 'L’Île des Défis CTF & du Terminal',
    subtitle: 'Les bases éthiques avant picoCTF, TryHackMe puis HackTheBox',
    summary:
      'Le grand cap : il connaît la charte du hacker éthique, sait utiliser les premières commandes Linux (ls, cd, cat) et adore résoudre des enquêtes guidées en respectant toujours la loi.',
    keySkills: [
      'Utiliser les commandes de base d’un terminal Linux sans appréhension',
      'Chercher un drapeau (flag) dans une énigme CTF junior',
      'Respecter scrupuleusement les 5 règles de la Charte éthique',
      'Passer sereinement vers picoCTF et TryHackMe au collège',
    ],
    platformIds: ['passe-ton-hack', 'picoctf', 'tryhackme'],
    weekendMission:
      'Signez ensemble la Charte éthique dans le Coin Parents, imprimez son diplôme personnalisé et tentez le Mini-Terminal Linux du labo.',
    milestones: [
      { id: 'm4-all-labs', label: 'Valider au moins 4 défis du Mini-Labo' },
      { id: 'm4-charter', label: 'Valider les 5 règles de la Charte éthique ensemble' },
      { id: 'm4-diploma', label: 'Imprimer son Diplôme de Cyber-Explorateur' },
    ],
  },
];

export interface PhishingCase {
  id: string;
  channel: string;
  sender: string;
  subject: string;
  body: string;
  linkPreview?: string;
  isPhishing: boolean;
  explanation: string;
  clues: string[];
}

export const PHISHING_CASES: PhishingCase[] = [
  {
    id: 'phish-1',
    channel: 'Chat de jeu',
    sender: 'Admin_Cadeau999',
    subject: 'URGENT : 10 000 pièces gratuites pendant 2 minutes !',
    body: 'Bravo ! Tu as été choisi au hasard. Clique vite ici et tape ton mot de passe avant que ton cadeau ne disparaisse !',
    linkPreview: 'http://r0blox-cadeaux-gratuits.xyz/login',
    isPhishing: true,
    explanation:
      'C’est un piège classique : un vrai modérateur ne demande JAMAIS ton mot de passe et ne te presse jamais en 2 minutes.',
    clues: [
      'Ton urgent (« pendant 2 minutes ») pour t’empêcher de réfléchir',
      'Demande directe du mot de passe',
      'Adresse piégée avec un zéro dans « r0blox » et un domaine .xyz inconnu',
    ],
  },
  {
    id: 'phish-2',
    channel: 'E-mail école (parent)',
    sender: 'secretariat@ecole-jules-verne.fr',
    subject: 'Sortie bibliothèque mardi après-midi',
    body: 'Bonjour, n’oubliez pas le sac en tissu pour emprunter deux livres mardi à 14h. Aucun mot de passe ni paiement n’est demandé. Bonne semaine !',
    isPhishing: false,
    explanation:
      'Ce message est tout à fait normal : expéditeur connu de l’école, ton calme, aucune demande de mot de passe ni de lien bizarre.',
    clues: [
      'Domaine officiel de l’école',
      'Information claire et sans pression',
      'Aucun lien suspect ni demande d’information secrète',
    ],
  },
  {
    id: 'phish-3',
    channel: 'SMS sur la tablette',
    sender: '+33 6 00 12 34 56',
    subject: 'Compte bloqué dans 10 minutes',
    body: 'ALERTE : Votre compte de jeu va être supprimé définitivement ! Confirmez vite votre carte bancaire parentale sur le lien ci-dessous.',
    linkPreview: 'http://securite-compte-alerte.net/verif',
    isPhishing: true,
    explanation:
      'C’est du phishing par la peur ! Les pirates font croire à une catastrophe pour pousser à cliquer sans vérifier avec un parent.',
    clues: [
      'Menace effrayante (« supprimé dans 10 minutes »)',
      'Numéro inconnu qui réclame une carte bancaire',
      'Lien qui n’appartient pas au vrai site du jeu',
    ],
  },
  {
    id: 'phish-4',
    channel: 'Notification Scratch',
    sender: 'no-reply@scratch.mit.edu',
    subject: 'Ton projet « Labyrinthe » a bien été enregistré',
    body: 'Ton travail est sauvegardé dans ton dossier « Mes projets ». Tu peux le rouvrir quand tu veux sur scratch.mit.edu.',
    linkPreview: 'https://scratch.mit.edu/mystuff/',
    isPhishing: false,
    explanation:
      'Message sûr : il provient du vrai domaine scratch.mit.edu, utilise HTTPS et ne demande aucun secret.',
    clues: [
      'Expéditeur officiel scratch.mit.edu',
      'Lien sécurisé HTTPS vers le vrai site',
      'Aucune demande urgente ni donnée personnelle réclamée',
    ],
  },
];

export interface CipherMission {
  id: string;
  plainText: string;
  shift: number;
  hint: string;
}

export const CIPHER_MISSIONS: CipherMission[] = [
  {
    id: 'cipher-1',
    plainText: 'BRAVO DETECTIVE',
    shift: 3,
    hint: 'Indice : Jules César utilisait souvent un petit décalage entre +2 et +4.',
  },
  {
    id: 'cipher-2',
    plainText: 'BOUCLIER CYBER',
    shift: 7,
    hint: 'Indice : cherche un nombre entre 5 et 9.',
  },
  {
    id: 'cipher-3',
    plainText: 'SECRET BIEN GARDE',
    shift: 13,
    hint: 'Indice : pile la moitié des 26 lettres de l’alphabet (le célèbre ROT13).',
  },
];

export interface FirewallPacket {
  id: string;
  label: string;
  source: string;
  type: 'trusted' | 'unknown_exe' | 'phishing_link';
  isThreat: boolean;
}

export const FIREWALL_PACKETS: FirewallPacket[] = [
  {
    id: 'pkt-1',
    label: 'devoir-maths.pdf',
    source: 'Espace École',
    type: 'trusted',
    isThreat: false,
  },
  {
    id: 'pkt-2',
    label: 'cadeau-infini.exe',
    source: 'Site inconnu',
    type: 'unknown_exe',
    isThreat: true,
  },
  {
    id: 'pkt-3',
    label: 'mon-chat-scratch.sb3',
    source: 'scratch.mit.edu',
    type: 'trusted',
    isThreat: false,
  },
  {
    id: 'pkt-4',
    label: 'lien-faux-login.html',
    source: 'Message suspect',
    type: 'phishing_link',
    isThreat: true,
  },
  {
    id: 'pkt-5',
    label: 'mise-a-jour-officielle.pkg',
    source: 'Éditeur vérifié',
    type: 'trusted',
    isThreat: false,
  },
  {
    id: 'pkt-6',
    label: 'triche-gratuite.exe',
    source: 'Popup publicitaire',
    type: 'unknown_exe',
    isThreat: true,
  },
];

export interface WeekPlanItem {
  week: string;
  title: string;
  duration: string;
  activity: string;
  goal: string;
}

export const FOUR_WEEK_PLAN: WeekPlanItem[] = [
  {
    week: 'Semaine 1',
    title: 'Les 3 super-réflexes de base',
    duration: '2 × 15 min',
    activity:
      'Jouez à Interland (Tour aux Trésors) puis testez ensemble les défis Mots de passe et Anti-Phishing du Mini-Labo.',
    goal: 'Créer le réflexe « je m’arrête 5 secondes et je vérifie avec un adulte ».',
  },
  {
    week: 'Semaine 2',
    title: 'Vie privée & réglages de la maison',
    duration: '2 × 15 min',
    activity:
      'Faites le défi Piège des Cookies + Super-Modérateur, puis cochez ensemble la Checklist maison sur son appareil.',
    goal: 'Comprendre que la sécurité commence concrètement sur sa tablette ou son PC.',
  },
  {
    week: 'Semaine 3',
    title: 'Inventer avec des blocs & du papier',
    duration: '2 × 20 min',
    activity:
      'Imprimez la Roue de César du Kit Papier A4 et construisez le Coffre-fort à 3 essais sur Scratch.',
    goal: 'Passer du rôle de simple utilisateur à celui de petit créateur curieux.',
  },
  {
    week: 'Semaine 4',
    title: 'Duel en famille & première Ceinture',
    duration: '1 × 20 min',
    activity:
      'Faites un Duel Parent-Enfant, passez la Ceinture Blanche et imprimez son Diplôme signé à deux !',
    goal: 'Célébrer ses progrès dans la joie et fixer l’envie de continuer à son rythme.',
  },
];

export interface HtbComparisonRow {
  dimension: string;
  atNine: string;
  atHtb: string;
}

export const HTB_COMPARISON: HtbComparisonRow[] = [
  {
    dimension: 'Langue & lecture',
    atNine: 'Français clair, phrases courtes et lecture audio disponible.',
    atHtb: 'Anglais technique dense (réseau, Linux, vulnérabilités serveur).',
  },
  {
    dimension: 'Outils utilisés',
    atNine: 'Jeux navigateur, Scratch, pixel art binaire et mini-labos guidés sans risque.',
    atHtb: 'Machines virtuelles, VPN, scans réseau (nmap) et ligne de commande avancée.',
  },
  {
    dimension: 'Motivation à 9 ans',
    atNine: 'Victoires rapides en 10 minutes, plaisir de créer et moments partagés en famille.',
    atHtb: 'Enquêtes longues de plusieurs heures pouvant vite décourager avant le collège.',
  },
  {
    dimension: 'Rôle dans le parcours',
    atNine: 'Pose des bases solides (logique, crypto, réflexes, éthique) avec le sourire.',
    atHtb: 'Super objectif dès 13–14 ans après picoCTF et TryHackMe.',
  },
];

export interface EthicalCharterRule {
  id: string;
  title: string;
  detail: string;
}

export const ETHICAL_CHARTER: EthicalCharterRule[] = [
  {
    id: 'charter-1',
    title: 'Je n’explore que ce qui m’appartient ou avec autorisation',
    detail:
      'Un hacker éthique teste uniquement ses propres créations ou des terrains d’entraînement faits pour ça, jamais le compte ou l’ordinateur de quelqu’un d’autre.',
  },
  {
    id: 'charter-2',
    title: 'Je protège mes secrets et ceux de ma famille',
    detail:
      'Je ne partage jamais mon vrai nom de famille, mon école, mon adresse ni un mot de passe dans un jeu ou un chat.',
  },
  {
    id: 'charter-3',
    title: 'Je viens en parler à un parent si quelque chose m’inquiète',
    detail:
      'Même si j’ai cliqué trop vite par erreur, je ne me fais pas gronder : on regarde et on répare ensemble calmement.',
  },
  {
    id: 'charter-4',
    title: 'J’utilise mes connaissances pour aider et construire',
    detail:
      'Si je repère un bug dans un jeu ou une appli, je le signale gentiment au lieu de tricher ou d’embêter les autres joueurs.',
  },
  {
    id: 'charter-5',
    title: 'Je reste curieux, patient et bienveillant en ligne',
    detail:
      'Derrière chaque pseudo se cache une vraie personne : je parle sur Internet avec le même respect que dans la cour d’école.',
  },
];
