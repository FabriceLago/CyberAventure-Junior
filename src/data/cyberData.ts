export type PlatformCategory = 'reflexes' | 'logique' | 'code' | 'passerelle';

export interface LearningStage {
  id: string;
  number: string;
  ageRange: string;
  duration: string;
  title: string;
  subtitle: string;
  summary: string;
  keySkills: string[];
  platformIds: string[];
  weekendMission: string;
  milestones: {
    id: string;
    label: string;
  }[];
}

export interface PlatformItem {
  id: string;
  name: string;
  publisher: string;
  category: PlatformCategory;
  categoryLabel: string;
  ageRange: string;
  pricing: string;
  language: string;
  format: string;
  url: string;
  shortPitch: string;
  cyberAngle: string;
  firstMission: string;
  parentTip: string;
  stageNumber: string;
}

export interface PhishingCase {
  id: string;
  channel: string;
  sender: string;
  subject: string;
  body: string;
  linkPreview?: string;
  isPhishing: boolean;
  clues: string[];
  explanation: string;
}

export interface CipherMission {
  id: string;
  title: string;
  hint: string;
  plainText: string;
  shift: number;
}

export interface FirewallPacket {
  id: string;
  label: string;
  source: string;
  type: 'image' | 'game_update' | 'unknown_exe' | 'phishing_link' | 'homework_pdf';
  isThreat: boolean;
  reason: string;
}

export const IMAGES = {
  hero: '/src/assets/images/hero_cyber_adventure_1796676353024.jpg',
  islands: '/src/assets/images/stage_islands_map_1796676352908.jpg',
  parentCoplay: '/src/assets/images/parent_child_coplay_1796676352842.jpg',
};

export const LEARNING_STAGES: LearningStage[] = [
  {
    id: 'stage-1',
    number: '01',
    ageRange: '9–10 ans',
    duration: 'Mois 1 à 3',
    title: 'Réflexes et bouclier numérique',
    subtitle: 'Comprendre les pièges avant de toucher au code',
    summary:
      'Avant de penser comme un défenseur technique, un enfant de 9 ans doit reconnaître les ruses du quotidien : faux cadeaux dans les jeux, mots de passe trop courts et partage excessif d’informations personnelles.',
    keySkills: [
      'Repérer un message piégé (phishing) et les fausses promesses',
      'Construire une phrase de passe longue et mémorisable',
      'Savoir quelles données garder privées en ligne',
      'Réagir calmement face à un lien ou un joueur suspect',
    ],
    platformIds: ['interland', 'cybersprinters'],
    weekendMission:
      'Terminer ensemble l’île « La Tour aux Trésors » sur Interland, puis inventer une phrase secrète rigolote de 4 mots dans le Mini-Labo.',
    milestones: [
      { id: 'm1-interland', label: 'Finir au moins 2 îles sur Interland – Google' },
      { id: 'm1-cybersprinters', label: 'Faire une partie guidée sur CyberSprinters' },
      { id: 'm1-password', label: 'Réussir le défi Coffre à mots de passe du Mini-Labo' },
    ],
  },
  {
    id: 'stage-2',
    number: '02',
    ageRange: '9–11 ans',
    duration: 'Mois 3 à 8',
    title: 'Logique et pensée algorithmique',
    subtitle: 'Comprendre comment un ordinateur obéit aux règles',
    summary:
      'La cybersécurité repose sur la compréhension fine de la logique d’un programme. Avec les blocs visuels, votre fils découvre les conditions (SI… ALORS), les boucles et les variables sans la barrière de la frappe au clavier.',
    keySkills: [
      'Enchaîner des instructions précises, des boucles et des conditions',
      'Concevoir des règles de vérification (code PIN, accès autorisé)',
      'Comprendre le codage binaire et le chiffrement simple',
      'Trouver et corriger un bug volontaire dans un programme',
    ],
    platformIds: ['scratch', 'codeorg'],
    weekendMission:
      'Créer sur Scratch un « Coffre-fort du détective » qui demande un code secret et déclenche une alarme après 3 essais ratés.',
    milestones: [
      { id: 'm2-codeorg', label: 'Compléter un parcours Heure de Code sur Code.org' },
      { id: 'm2-scratch', label: 'Créer un mini-jeu de code secret sur Scratch' },
      { id: 'm2-firewall', label: 'Protéger l’ordinateur dans le Pare-feu en Blocs' },
    ],
  },
  {
    id: 'stage-3',
    number: '03',
    ageRange: '10–12 ans',
    duration: 'Mois 8 à 18',
    title: 'Du bloc au vrai code par le jeu',
    subtitle: 'Python en donjon et sécurité côté serveur sur Roblox',
    summary:
      'Une fois la logique acquise, on passe doucement au vrai code dans des univers qu’il adore. CodeCombat rend Python naturel, tandis que Roblox Studio enseigne un principe fondamental de la cybersécurité : ne jamais faire aveuglément confiance au client.',
    keySkills: [
      'Écrire ses premières vraies lignes de Python (syntaxe, fonctions)',
      'Découvrir le langage Lua dans Roblox Studio',
      'Comprendre la différence entre joueur (client) et serveur',
      'Empêcher les tricheurs d’abuser d’un jeu créé maison',
    ],
    platformIds: ['codecombat', 'roblox'],
    weekendMission:
      'Terminer les 5 premiers donjons de CodeCombat en Python, puis ouvrir un monde privé dans Roblox Studio pour modifier la vitesse d’un obstacle.',
    milestones: [
      { id: 'm3-codecombat', label: 'Terminer le premier chapitre Donjon sur CodeCombat' },
      { id: 'm3-roblox', label: 'Créer un parcours privé dans Roblox Studio' },
      { id: 'm3-cipher', label: 'Décoder les 3 messages de la Roue de César' },
    ],
  },
  {
    id: 'stage-4',
    number: '04',
    ageRange: '12–14+ ans',
    duration: 'Passerelle collège',
    title: 'Premiers défis CTF et cap vers HackTheBox',
    subtitle: 'La vraie transition vers le hacking éthique guidé',
    summary:
      'À 9 ans, HackTheBox est trop aride (terminal Linux, réseaux TCP/IP, anglais technique). Mais dès le début du collège, les énigmes juniors de PicoCTF puis les parcours guidés de TryHackMe ouvrent la voie vers HackTheBox Academy sans frustration.',
    keySkills: [
      'Résoudre des énigmes de cryptographie et de fichiers cachés (CTF)',
      'Découvrir le terminal Linux et le fonctionnement du Web (HTTP)',
      'Pratiquer dans des laboratoires légaux et isolés (sandbox)',
      'Respecter strictement le cadre légal et éthique',
    ],
    platformIds: ['picoctf', 'tryhackme', 'hackthebox'],
    weekendMission:
      'Garder HackTheBox comme objectif motivant (« niveau ceinture noire ») et explorer ensemble le concept de Capture The Flag grâce aux énigmes du Mini-Labo.',
    milestones: [
      { id: 'm4-charter', label: 'Signer ensemble la Charte du Cyber-Explorateur Éthique' },
      { id: 'm4-all-labs', label: 'Valider les 4 missions du Mini-Labo CyberAventure' },
    ],
  },
];

export const PLATFORMS: PlatformItem[] = [
  {
    id: 'interland',
    name: 'Interland – Google',
    publisher: 'Google (Be Internet Awesome)',
    category: 'reflexes',
    categoryLabel: 'Réflexes Cyber',
    ageRange: '8–12 ans',
    pricing: 'Gratuit',
    language: 'Français',
    format: 'Navigateur sans compte',
    url: 'https://beinternetawesome.withgoogle.com/fr_fr/interland',
    shortPitch:
      'Un jeu d’aventure coloré en 4 îles pour apprendre les bases de la sécurité en ligne : mots de passe, hameçonnage, vie privée et civisme numérique.',
    cyberAngle:
      'L’île « La Rivière de la Réalité » entraîne directement à démasquer le phishing et l’ingénierie sociale, tandis que « La Tour aux Trésors » illustre la force d’un mot de passe.',
    firstMission:
      'Lancez « La Tour aux Trésors » en duo : laissez votre fils collecter les éléments de mot de passe pendant que vous commentez pourquoi les pirates échouent.',
    parentTip:
      'Aucun compte requis et zéro publicité. Parfait comme toute première séance de 20 minutes ce week-end.',
    stageNumber: '01',
  },
  {
    id: 'cybersprinters',
    name: 'CyberSprinters',
    publisher: 'NCSC (Royaume-Uni)',
    category: 'reflexes',
    categoryLabel: 'Réflexes Cyber',
    ageRange: '7–11 ans',
    pricing: 'Gratuit',
    language: 'Anglais simple',
    format: 'Navigateur sans compte',
    url: 'https://www.ncsc.gov.uk/collection/cybersprinters',
    shortPitch:
      'Jeu de course dynamique créé par l’agence britannique de cybersécurité : il faut courir, esquiver les cyber-monstres et répondre à des quiz éclair pour recharger sa batterie.',
    cyberAngle:
      'Introduit les vrais bons réflexes (mises à jour, appareils verrouillés, pièces jointes douteuses) avec un rythme d’arcade très accrocheur pour un enfant de 9 ans.',
    firstMission:
      'Jouez à deux : votre fils dirige le personnage au clavier et vous lisez ensemble les courtes questions en anglais — un bonus idéal pour le vocabulaire cyber.',
    parentTip:
      'Le site propose aussi des fiches d’activités sans écran à imprimer pour prolonger la discussion autour de la table.',
    stageNumber: '01',
  },
  {
    id: 'scratch',
    name: 'Scratch',
    publisher: 'MIT Media Lab',
    category: 'logique',
    categoryLabel: 'Logique & Blocs',
    ageRange: '8–12 ans',
    pricing: 'Gratuit',
    language: 'Français',
    format: 'Navigateur ou hors-ligne',
    url: 'https://scratch.mit.edu/',
    shortPitch:
      'L’atelier incontournable de programmation par blocs visuels. L’enfant assemble des briques logiques pour créer des jeux, des animations et des casse-têtes.',
    cyberAngle:
      'On y comprend comment fonctionne une condition de sécurité, un mot de passe vérifié par variable, ou un chiffrement lettre par lettre (code de César).',
    firstMission:
      'Construisez un sprite « Gardien » qui pose une question secrète : si la réponse correspond à la variable clé, la porte s’ouvre ; sinon, le compteur d’essais descend.',
    parentTip:
      'Utilisez la version hors-ligne ou un compte avec pseudo anonyme (jamais son vrai prénom ni sa ville). L’intérêt ici est de créer, pas de discuter dans les commentaires.',
    stageNumber: '02',
  },
  {
    id: 'codeorg',
    name: 'Code.org',
    publisher: 'Code.org',
    category: 'logique',
    categoryLabel: 'Logique & Blocs',
    ageRange: '7–14 ans',
    pricing: 'Gratuit',
    language: 'Français',
    format: 'Navigateur',
    url: 'https://code.org/',
    shortPitch:
      'Des parcours progressifs illustrés avec Minecraft, Star Wars ou des labyrinthes logiques, suivis d’ateliers sur le fonctionnement d’Internet et des données.',
    cyberAngle:
      'Le « Cours Express » structure la rigueur logique et inclut des modules sur le binaire, les paquets réseau et le chiffrement adaptés aux jeunes curieux.',
    firstMission:
      'Commencez par l’activité « Minecraft : Voyage aquatique » (30 minutes) pour travailler les boucles et les conditions sans effort.',
    parentTip:
      'Permet de basculer à tout moment l’affichage des blocs vers le JavaScript équivalent : excellent pont visuel avant CodeCombat.',
    stageNumber: '02',
  },
  {
    id: 'codecombat',
    name: 'CodeCombat',
    publisher: 'CodeCombat',
    category: 'code',
    categoryLabel: 'Code par le jeu',
    ageRange: '9–14 ans',
    pricing: 'Freemium (début gratuit)',
    language: 'Français (interface)',
    format: 'Navigateur',
    url: 'https://codecombat.com/',
    shortPitch:
      'Un jeu de rôle médiéval-fantastique où chaque mouvement, attaque ou esquive du héros s’écrit en vrai code Python ou JavaScript.',
    cyberAngle:
      'Python est le langage roi en cybersécurité. CodeCombat familiarise naturellement l’enfant à sa syntaxe réelle (parenthèses, chaînes de texte, boucles) avec complétion automatique.',
    firstMission:
      'Choisissez « Python » dès le départ (plutôt que JavaScript) et explorez gratuitement le premier monde « Donjon de Kithgard ».',
    parentTip:
      'Les premiers niveaux gratuits suffisent largement pour tester l’accroche pendant plusieurs semaines avant d’envisager un abonnement.',
    stageNumber: '03',
  },
  {
    id: 'roblox',
    name: 'Roblox Studio',
    publisher: 'Roblox Corporation',
    category: 'code',
    categoryLabel: 'Code par le jeu',
    ageRange: '9–14 ans',
    pricing: 'Gratuit',
    language: 'Français / Anglais',
    format: 'Logiciel PC / Mac',
    url: 'https://create.roblox.com/',
    shortPitch:
      'L’outil de création officiel derrière Roblox. Au lieu d’être simple joueur, votre fils devient créateur de mondes 3D et écrit des scripts en langage Lua.',
    cyberAngle:
      'C’est une porte d’entrée formidable vers la vraie sécurité applicative : protéger un jeu contre les tricheurs en validant les scores côté serveur plutôt que côté joueur.',
    firstMission:
      'Créez un jeu en mode privé (non publié) et ajoutez une plateforme piégée avec un script Lua de 5 lignes qui téléporte le joueur.',
    parentTip:
      'Point clé à 9 ans : activez le contrôle parental Roblox (PIN parent, chat restreint ou désactivé, expériences filtrées par âge) et travaillez d’abord dans Roblox Studio en local.',
    stageNumber: '03',
  },
  {
    id: 'picoctf',
    name: 'PicoCTF (picoGym)',
    publisher: 'Carnegie Mellon University',
    category: 'passerelle',
    categoryLabel: 'Passerelle CTF',
    ageRange: '11–16 ans',
    pricing: 'Gratuit',
    language: 'Anglais',
    format: 'Navigateur (Webshell)',
    url: 'https://picoctf.org/',
    shortPitch:
      'La référence mondiale du Capture The Flag éducatif pour jeunes. Des centaines de petites énigmes de logique, de cryptographie et de fichiers cachés.',
    cyberAngle:
      'Reprend exactement l’esprit « chasse au drapeau » de HackTheBox, mais avec des indices progressifs et des défis pensés dès le collège (catégorie General Skills & Crypto).',
    firstMission:
      'À réserver pour plus tard (ou en duo parent-enfant très guidé sur les défis « Easy » de décodage de texte comme Base64 ou César).',
    parentTip:
      'Excellente étape intermédiaire vers 11–12 ans : 100 % légal, académique et sans contenu inapproprié.',
    stageNumber: '04',
  },
  {
    id: 'tryhackme',
    name: 'TryHackMe (Pre-Security)',
    publisher: 'TryHackMe',
    category: 'passerelle',
    categoryLabel: 'Passerelle CTF',
    ageRange: '12–16+ ans',
    pricing: 'Freemium',
    language: 'Anglais',
    format: 'Navigateur (labos virtuels)',
    url: 'https://tryhackme.com/',
    shortPitch:
      'Des salles interactives très guidées expliquant comment fonctionnent Internet, les adresses IP, Linux et les failles web avec des mini-questions à chaque étape.',
    cyberAngle:
      'Beaucoup plus pédagogique et progressif que HackTheBox pour un grand débutant : les machines se lancent directement dans le navigateur.',
    firstMission:
      'À garder pour le collège (parcours « Pre-Security ») quand votre fils sera à l’aise avec le clavier et l’anglais de base.',
    parentTip:
      'Accompagnez toujours les premières séances pour ancrer la règle d’or : on ne teste jamais une technique en dehors d’un labo autorisé.',
    stageNumber: '04',
  },
  {
    id: 'hackthebox',
    name: 'HackTheBox Academy',
    publisher: 'Hack The Box',
    category: 'passerelle',
    categoryLabel: 'Passerelle CTF',
    ageRange: '13–14+ ans',
    pricing: 'Freemium',
    language: 'Anglais',
    format: 'Navigateur / VPN',
    url: 'https://academy.hackthebox.com/',
    shortPitch:
      'Plateforme professionnelle et ludifiée de cybersécurité offensive et défensive. Très stimulante, mais conçue pour des adolescents avancés et adultes.',
    cyberAngle:
      'À 9 ans, l’interface principale (machines à pirater sans guide) décourage vite. En revanche, HTB Academy (modules Tier 0) devient un super cap vers 13–14 ans.',
    firstMission:
      'Utilisez-la aujourd’hui comme source d’inspiration (« c’est le stade olympique qu’on prépare avec Scratch, CodeCombat et nos mini-défis ! »).',
    parentTip:
      'Ne brûlez pas les étapes : un enfant qui maîtrise d’abord la logique, Python et les bases réseau avancera 3 fois plus vite sur HTB à l’adolescence.',
    stageNumber: '04',
  },
];

export const PHISHING_CASES: PhishingCase[] = [
  {
    id: 'case-robux',
    channel: 'Message dans un jeu',
    sender: 'Admin_Robux_Gratuit99',
    subject: 'BRAVO ! Tu as gagné 10 000 Robux gratuits !',
    body: 'Salut champion ! Ton pseudo a été tiré au sort aujourd’hui. Clique vite avant 5 minutes et entre ton mot de passe Roblox pour recevoir tes 10 000 Robux tout de suite.',
    linkPreview: 'http://robux-cadeau-rapide.xyz/login',
    isPhishing: true,
    clues: [
      'Promesse trop belle pour être vraie (10 000 Robux gratuits)',
      'Pression d’urgence (« avant 5 minutes »)',
      'Demande directe de mot de passe (un vrai modérateur ne le demande jamais)',
      'Adresse du lien suspecte (.xyz au lieu de roblox.com)',
    ],
    explanation:
      'C’est un piège classique (phishing) ! Les escrocs utilisent la promesse d’un gros cadeau et l’urgence pour voler les comptes de jeu.',
  },
  {
    id: 'case-school',
    channel: 'Messagerie familiale (ENT)',
    sender: 'Mme Laurent — École Jules Verne',
    subject: 'Sortie au musée des sciences jeudi prochain',
    body: 'Bonjour à tous, n’oubliez pas le pique-nique et une gourde pour la sortie scolaire de jeudi. Départ à 8h45 devant le portail. Aucune inscription supplémentaire n’est nécessaire.',
    isPhishing: false,
    clues: [
      'Expéditeur connu et cohérent (l’enseignante via l’espace de l’école)',
      'Aucune demande de mot de passe, d’argent ni de clic précipité',
      'Information concrète que les parents peuvent vérifier facilement',
    ],
    explanation:
      'Ce message est sûr : il ne réclame aucun renseignement secret, ne contient aucun lien bizarre et provient d’une source habituelle.',
  },
  {
    id: 'case-ban',
    channel: 'E-mail reçu sur la tablette',
    sender: 'support-securite@g00gle-alerte.net',
    subject: 'URGENT : Ton compte sera supprimé ce soir !',
    body: 'Nous avons détecté une erreur grave sur ton compte. Pour éviter la suppression immédiate, confirme ton adresse, ta date de naissance et ton code secret ici.',
    linkPreview: 'http://g00gle-alerte.net/verif-compte',
    isPhishing: true,
    clues: [
      'Fausse adresse avec des zéros dans « g00gle-alerte.net »',
      'Menace pour faire peur (« supprimé ce soir »)',
      'Demande de données personnelles et de code secret',
    ],
    explanation:
      'Piège ! Remarque les deux zéros « 00 » à la place des lettres « oo » dans Google. Quand un message cherche à faire peur, on appelle toujours un parent avant de cliquer.',
  },
  {
    id: 'case-scratch',
    channel: 'Notification Scratch',
    sender: 'Système Scratch (scratch.mit.edu)',
    subject: 'Ton projet « Coffre Secret » a reçu une étoile',
    body: 'Un membre de la communauté a aimé ton projet « Coffre Secret ». Tu peux le retrouver dans ton dossier « Mes projets » lors de ta prochaine visite sur scratch.mit.edu.',
    linkPreview: 'https://scratch.mit.edu/mystuff/',
    isPhishing: false,
    clues: [
      'Adresse officielle vérifiable (https://scratch.mit.edu)',
      'Aucune demande d’identifiants ni d’action urgente',
      'On peut même ouvrir Scratch soi-même sans cliquer sur le lien',
    ],
    explanation:
      'C’est une notification normale et sûre. Astuce de pro : même quand un message semble vrai, on peut ouvrir le site officiel soi-même depuis ses favoris.',
  },
];

export const CIPHER_MISSIONS: CipherMission[] = [
  {
    id: 'cipher-1',
    title: 'Mission 1 : Le mot de passe du phare',
    hint: 'Indice : décale la roue de 3 crans (le vrai code de Jules César !)',
    plainText: 'BOUCLIER',
    shift: 3,
  },
  {
    id: 'cipher-2',
    title: 'Mission 2 : Alerte sur le pont',
    hint: 'Indice : essaie un décalage entre 4 et 7 pour lire deux mots.',
    plainText: 'CODE SECRET',
    shift: 5,
  },
  {
    id: 'cipher-3',
    title: 'Mission 3 : Le message du robot',
    hint: 'Indice : un décalage de 7 lettres cache le nom d’un langage de programmation.',
    plainText: 'PYTHON JUNIOR',
    shift: 7,
  },
];

export const FIREWALL_PACKETS: FirewallPacket[] = [
  {
    id: 'pkt-1',
    label: 'dessin-chat.png',
    source: 'Bibliothèque Scratch',
    type: 'image',
    isThreat: false,
    reason: 'Image sûre pour illustrer un projet créatif.',
  },
  {
    id: 'pkt-2',
    label: 'robux-hack.exe',
    source: 'Site inconnu',
    type: 'unknown_exe',
    isThreat: true,
    reason: 'Fichier exécutable (.exe) inconnu : risque élevé de virus !',
  },
  {
    id: 'pkt-3',
    label: 'mise-a-jour-jeu.pkg',
    source: 'Éditeur officiel vérifié',
    type: 'game_update',
    isThreat: false,
    reason: 'Mise à jour officielle : elle corrige justement des failles de sécurité.',
  },
  {
    id: 'pkt-4',
    label: 'gagne-skin-vite.xyz',
    source: 'Chat anonyme',
    type: 'phishing_link',
    isThreat: true,
    reason: 'Lien de phishing déguisé en récompense gratuite.',
  },
  {
    id: 'pkt-5',
    label: 'fiche-maths.pdf',
    source: 'École (ENT)',
    type: 'homework_pdf',
    isThreat: false,
    reason: 'Document scolaire légitime envoyé par l’école.',
  },
  {
    id: 'pkt-6',
    label: 'triche-auto.exe',
    source: 'Lien dans une vidéo',
    type: 'unknown_exe',
    isThreat: true,
    reason: 'Les faux logiciels de triche cachent très souvent des voleurs de mots de passe.',
  },
];

export const FOUR_WEEK_PLAN = [
  {
    week: 'Semaine 1',
    title: 'Jouer aux détectives du web',
    duration: '2 × 20 min',
    activity:
      'Explorer « Interland – Google » ensemble (Tour aux Trésors + Rivière de la Réalité) et tester le détecteur de phishing du Mini-Labo.',
    goal: 'Créer un vocabulaire commun autour de la prudence numérique, sans dramatiser.',
  },
  {
    week: 'Semaine 2',
    title: 'Logique de blocs et premier coffre-fort',
    duration: '2 × 30 min',
    activity:
      'Faire une activité « Heure de Code » sur Code.org puis bâtir sur Scratch un mini-jeu où un gardien demande un code secret.',
    goal: 'Comprendre qu’un ordinateur applique strictement les règles qu’on lui programme.',
  },
  {
    week: 'Semaine 3',
    title: 'Premiers pas en vrai Python ludique',
    duration: '2 × 25 min',
    activity:
      'Lancer le donjon gratuit de CodeCombat en Python et faire une partie rapide de CyberSprinters pour réviser les réflexes en s’amusant.',
    goal: 'Découvrir que taper du vrai code ressemble à lancer des sorts dans un jeu.',
  },
  {
    week: 'Semaine 4',
    title: 'Passer dans les coulisses de Roblox Studio',
    duration: '1 × 40 min',
    activity:
      'Ouvrir Roblox Studio (hors publication) pour créer une petite carte et discuter de comment un jeu empêche les tricheurs. Signer la Charte Éthique.',
    goal: 'Passer de consommateur de jeux à créateur curieux et responsable.',
  },
];

export const HTB_COMPARISON = [
  {
    dimension: 'Prérequis techniques',
    atNine: 'Savoir lire, utiliser la souris/clavier, découvrir la logique par blocs.',
    atHtb: 'Terminal Linux, réseaux (IP, ports, HTTP), lecture de code Python/Bash.',
  },
  {
    dimension: 'Langue',
    atNine: 'Français (Interland, Scratch, Code.org, CodeCombat) + un peu d’anglais guidé.',
    atHtb: 'Anglais technique avancé (documentation, énoncés, rapports de vulnérabilités).',
  },
  {
    dimension: 'Type de plaisir',
    atNine: 'Feedback immédiat, visuels ludiques, quêtes courtes de 10 à 20 minutes.',
    atHtb: 'Enquêtes longues (1 à 4 heures), autonomie, recherche dans la documentation.',
  },
  {
    dimension: 'Rôle du parent',
    atNine: 'Co-pilote bienveillant : on joue à côté, on célèbre les idées, on cadre la sécurité.',
    atHtb: 'Cadre légal et éthique clair (uniquement sur des cibles virtuelles autorisées).',
  },
];

export const ETHICAL_CHARTER = [
  {
    id: 'rule-1',
    title: 'Jamais sans permission',
    detail: 'Je teste mes découvertes uniquement sur mes propres projets ou sur des jeux éducatifs autorisés.',
  },
  {
    id: 'rule-2',
    title: 'Mes secrets restent privés',
    detail: 'Je ne partage jamais mon vrai nom, mon adresse, mon école ou mon mot de passe dans un jeu.',
  },
  {
    id: 'rule-3',
    title: 'En cas de doute, je mets pause',
    detail: 'Si un message me fait peur ou me promet un cadeau incroyable, j’appelle un parent avant de cliquer.',
  },
  {
    id: 'rule-4',
    title: 'Construire pour mieux protéger',
    detail: 'J’apprends comment fonctionnent les programmes et les jeux pour mieux les sécuriser, pas pour embêter les autres.',
  },
  {
    id: 'rule-5',
    title: 'Respect et bienveillance en ligne',
    detail: 'Un vrai cyber-défenseur protège les autres joueurs et reste fair-play dans toutes ses parties.',
  },
];
