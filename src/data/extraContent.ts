import type { LabId } from '../components/MiniLabSection';
import type { BeltId } from '../types/progress';

export interface GuidedProject {
  id: string;
  platform: string;
  difficulty: string;
  duration: string;
  title: string;
  cyberConcept: string;
  summary: string;
  steps: string[];
  codeLabel: string;
  codeSnippet: string;
  whyItMatters: string;
}

export const GUIDED_PROJECTS: GuidedProject[] = [
  {
    id: 'proj-scratch-vault',
    platform: 'Scratch',
    difficulty: 'Dès 9 ans',
    duration: '15–20 min',
    title: 'Coffre-fort à 3 essais (Anti-Force Brute)',
    cyberConcept: 'Limitation des essais (Rate Limiting)',
    summary:
      'Fabrique un coffre-fort dans Scratch qui demande un code secret, mais se bloque 10 secondes si quelqu’un se trompe 3 fois de suite !',
    steps: [
      'Crée deux variables dans Scratch : « essais » (mise à 0) et « code_secret » (ex. DRAGON42).',
      'Quand on clique sur le drapeau vert, demande « Quel est le code secret ? ».',
      'Si la réponse est égale au code secret, affiche « Coffre ouvert ! » et joue un son joyeux.',
      'Sinon, ajoute 1 à « essais ». Si « essais = 3 », affiche « Alarme ! Attends 10 secondes » et bloque avec « attendre 10 secondes ».',
    ],
    codeLabel: 'Pseudo-blocs Scratch à recopier',
    codeSnippet: `quand le drapeau vert est cliqué
mettre [essais] à 0
répéter jusqu'à <(essais) = 3>
  demander [Code du coffre ?] et attendre
  si <(réponse) = [DRAGON42]> alors
    dire [Bravo ! Coffre ouvert !] pendant 3 secondes
    stop [tout]
  sinon
    ajouter 1 à [essais]
    dire [Raté ! Essaie encore.] pendant 2 secondes
  fin
fin
dire [Trop d'essais ! Coffre verrouillé 10 secondes.] pendant 10 secondes`,
    whyItMatters:
      'Les vrais téléphones et sites web font exactement pareil : bloquer après quelques erreurs empêche les robots de tester des millions de codes à la seconde.',
  },
  {
    id: 'proj-scratch-caesar',
    platform: 'Scratch',
    difficulty: '9–10 ans',
    duration: '20 min',
    title: 'Machine à messages secrets (Code de César)',
    cyberConcept: 'Chiffrement par substitution',
    summary:
      'Transforme un lutin Scratch en espion gentil qui décale chaque lettre d’un mot pour envoyer un message secret à un parent.',
    steps: [
      'Crée une liste « Alphabet » contenant les 26 lettres de A à Z.',
      'Demande le mot à chiffrer et un nombre secret entre 1 et 10.',
      'Pour chaque lettre du mot, trouve sa position dans la liste et prends la lettre décalée.',
      'Assemble les nouvelles lettres dans une variable « resultat » et fais parler le lutin !',
    ],
    codeLabel: 'Logique de chiffrement Scratch',
    codeSnippet: `// Pour chaque lettre i du message :
position = numéro d'élément de (lettre i de message) dans [Alphabet]
nouvelle_position = ((position + decalage - 1) modulo 26) + 1
ajouter (élément nouvelle_position de [Alphabet]) à [resultat]`,
    whyItMatters:
      'Même si Internet utilise aujourd’hui des mathématiques bien plus costauds (comme AES-GCM), le principe de base reste identique : transformer un texte avec une clé.',
  },
  {
    id: 'proj-python-checker',
    platform: 'Python (CodeCombat / Basthon)',
    difficulty: '10+ ans',
    duration: '15 min',
    title: 'Testeur de mot de passe en 12 lignes de Python',
    cyberConcept: 'Validation de sécurité côté code',
    summary:
      'Écris un tout petit programme Python qui note la solidité d’un mot de passe et donne un conseil gentil pour l’améliorer.',
    steps: [
      'Ouvre un éditeur Python simple (comme Basthon ou Thonny) avec un parent.',
      'Recopie le programme ci-dessous en lisant chaque ligne à voix haute.',
      'Teste d’abord un mot trop court (« chat »), puis une longue phrase rigolote !',
      'Bonus : ajoute une règle qui vérifie s’il y a un point d’exclamation « ! ».',
    ],
    codeLabel: 'Script Python débutant',
    codeSnippet: `mot = input("Teste un mot de passe imaginaire : ")
score = 0

if len(mot) >= 12:
    score += 2
if any(c.isdigit() for c in mot):
    score += 1
if any(c.isupper() for c in mot):
    score += 1

if score >= 4:
    print("Super bouclier ! Ce mot de passe est très solide.")
else:
    print("Astuce : allonge-le avec 3 mots rigolos et un chiffre !")`,
    whyItMatters:
      'En cybersécurité, on n’attend pas que les utilisateurs devinent les règles : on écrit du code clair qui vérifie et guide automatiquement.',
  },
  {
    id: 'proj-roblox-door',
    platform: 'Roblox Studio (Lua)',
    difficulty: '10–12 ans',
    duration: '20 min',
    title: 'Porte secrète anti-triche côté serveur',
    cyberConcept: 'Autorité du serveur (Server-Authoritative)',
    summary:
      'Apprends pourquoi un jeu en ligne vérifie toujours les clés et les pièces sur le serveur, et jamais uniquement sur l’ordinateur du joueur.',
    steps: [
      'Dans un projet Roblox Studio privé, place une brique « PorteSecrete » dans le Workspace.',
      'Ajoute un Script serveur (et non un LocalScript !) à l’intérieur de la porte.',
      'Vérifie côté serveur si le joueur possède bien le badge « CleVerte » avant d’ouvrir.',
      'Teste en mode Play : la porte devient transparente et laisse passer uniquement les joueurs autorisés !',
    ],
    codeLabel: 'Script Lua serveur (Roblox Studio)',
    codeSnippet: `local porte = script.Parent

porte.Touched:Connect(function(hit)
    local joueur = game.Players:GetPlayerFromCharacter(hit.Parent)
    if joueur and joueur:FindFirstChild("CleVerte") then
        porte.Transparency = 0.7
        porte.CanCollide = false
        task.wait(3)
        porte.Transparency = 0
        porte.CanCollide = true
    end
end)`,
    whyItMatters:
      'Un tricheur peut modifier ce qui se passe sur son propre écran, mais jamais ce que vérifie un serveur bien protégé.',
  },
];

export interface GlossaryTerm {
  id: string;
  term: string;
  category: 'Sécurité' | 'Internet' | 'Code';
  analogyTitle: string;
  simpleDefinition: string;
  realExample: string;
  relatedLab?: string;
  relatedLabId?: LabId;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'gl-phishing',
    term: 'Phishing (Hameçonnage)',
    category: 'Sécurité',
    analogyTitle: 'Un déguisement de facteur',
    simpleDefinition:
      'Un faux message qui imite un jeu, une école ou un magasin pour te pousser à cliquer vite et donner un secret.',
    realExample: 'Un message promettant 10 000 pièces gratuites si tu tapes ton mot de passe.',
    relatedLab: 'Anti-Phishing',
    relatedLabId: 'phishing',
  },
  {
    id: 'gl-2fa',
    term: 'Double authentification (2FA)',
    category: 'Sécurité',
    analogyTitle: 'Une clé + un code secret temporaire',
    simpleDefinition:
      'Même si quelqu’un devine ton mot de passe, il ne peut pas entrer sans le code à 6 chiffres qui change toutes les 30 secondes.',
    realExample: 'Un code reçu sur le téléphone du parent pour confirmer une connexion.',
    relatedLab: 'Code 2FA',
    relatedLabId: 'twofactor',
  },
  {
    id: 'gl-firewall',
    term: 'Pare-feu (Firewall)',
    category: 'Sécurité',
    analogyTitle: 'Le gardien à la porte du château',
    simpleDefinition:
      'Un programme qui inspecte tout ce qui entre et sort de ton ordinateur pour bloquer les visiteurs suspects.',
    realExample: 'Bloquer un fichier inconnu .exe tout en laissant passer ton devoir PDF.',
    relatedLab: 'Pare-feu Blocs',
    relatedLabId: 'firewall',
  },
  {
    id: 'gl-cookie',
    term: 'Cookie (et traceur pub)',
    category: 'Internet',
    analogyTitle: 'Un petit post-it collé dans ton navigateur',
    simpleDefinition:
      'Un mini fichier qui se souvient de ta langue ou de ton panier, mais certains cookies suivent aussi les sites que tu visites pour afficher des pubs.',
    realExample: 'Cliquer sur « Continuer sans accepter » pour refuser les traceurs publicitaires.',
    relatedLab: 'Piège des Cookies',
    relatedLabId: 'cookies',
  },
  {
    id: 'gl-https',
    term: 'HTTPS (Le cadenas)',
    category: 'Internet',
    analogyTitle: 'Une enveloppe blindée et scellée',
    simpleDefinition:
      'Transforme ce que tu envoies à un site web en code indéchiffrable pendant le voyage sur Internet.',
    realExample: 'L’adresse commence par https:// avant d’envoyer un mot de passe.',
    relatedLab: 'Cadenas HTTPS',
    relatedLabId: 'https',
  },
  {
    id: 'gl-url',
    term: 'URL (Adresse web)',
    category: 'Internet',
    analogyTitle: 'L’adresse postale d’une maison sur Internet',
    simpleDefinition:
      'Le texte en haut du navigateur qui indique exactement sur quel site tu te trouves. Le vrai propriétaire est toujours avant le premier « / ».',
    realExample: 'scratch.mit.edu est vrai, mais scratch.cadeau.xyz appartient à cadeau.xyz.',
    relatedLab: 'Inspecteur URL',
    relatedLabId: 'url',
  },
  {
    id: 'gl-wifi',
    term: 'Wi-Fi public',
    category: 'Internet',
    analogyTitle: 'Parler à voix haute dans un café',
    simpleDefinition:
      'Un réseau gratuit sans mot de passe où un voisin curieux peut parfois observer plus facilement ce qui circule.',
    realExample: 'Ne jamais taper un mot de passe important sur un Wi-Fi ouvert inconnu.',
    relatedLab: 'Wi-Fi du Café',
    relatedLabId: 'wifi',
  },
  {
    id: 'gl-exif',
    term: 'Métadonnées EXIF',
    category: 'Sécurité',
    analogyTitle: 'L’étiquette invisible au dos d’une photo',
    simpleDefinition:
      'Des informations cachées dans une photo numérique : la date, l’heure, l’appareil et parfois le lieu GPS exact.',
    realExample: 'Retirer la localisation GPS avant de partager une photo de vacances.',
    relatedLab: 'Photo & EXIF',
    relatedLabId: 'photo',
  },
  {
    id: 'gl-crypto',
    term: 'Cryptographie',
    category: 'Code',
    analogyTitle: 'Un langage secret compris avec une clé',
    simpleDefinition:
      'L’art de transformer un message clair en texte brouillé pour que seuls ceux qui possèdent la clé puissent le lire.',
    realExample: 'Décaler chaque lettre de +3 places avec la Roue de César.',
    relatedLab: 'Roue de César',
    relatedLabId: 'cipher',
  },
  {
    id: 'gl-hash',
    term: 'Empreinte (Hash SHA-256)',
    category: 'Code',
    analogyTitle: 'Une empreinte digitale unique pour un texte',
    simpleDefinition:
      'Un calcul à sens unique qui transforme un mot de passe en code fixe : changer une seule lettre change toute l’empreinte.',
    realExample: 'Les sites sérieux gardent l’empreinte de ton mot de passe, jamais le mot en clair.',
    relatedLab: 'Empreinte SHA-256',
    relatedLabId: 'sha256',
  },
  {
    id: 'gl-binary',
    term: 'Code binaire (0 et 1)',
    category: 'Code',
    analogyTitle: 'Des milliers de petits interrupteurs',
    simpleDefinition:
      'Le langage de base des ordinateurs où tout (lettres, dessins, sons) est représenté par 0 (éteint) et 1 (allumé).',
    realExample: 'La lettre A s’écrit 01000001 dans la mémoire de ton ordinateur.',
    relatedLab: 'Pixel Art Binaire',
    relatedLabId: 'binary',
  },
  {
    id: 'gl-stego',
    term: 'Stéganographie',
    category: 'Code',
    analogyTitle: 'De l’encre invisible dans un dessin',
    simpleDefinition:
      'Cacher discrètement un message secret à l’intérieur d’une image ou d’un fichier tout à fait ordinaire.',
    realExample: 'Glisser un indice secret dans les nuances invisibles de quelques pixels.',
    relatedLab: 'Stéganographie',
    relatedLabId: 'stego',
  },
  {
    id: 'gl-bugbounty',
    term: 'Bug Bounty (Chasse aux bugs)',
    category: 'Sécurité',
    analogyTitle: 'Trouver une fenêtre mal fermée pour aider le propriétaire',
    simpleDefinition:
      'Repérer une erreur dans un programme ou un jeu et prévenir gentiment ses créateurs pour qu’ils la réparent.',
    realExample: 'Signaler un bug qui donne des pièces infinies au lieu d’en profiter pour tricher.',
    relatedLab: 'Bug Bounty',
    relatedLabId: 'bugbounty',
  },
  {
    id: 'gl-backup',
    term: 'Sauvegarde hors-ligne (Backup)',
    category: 'Sécurité',
    analogyTitle: 'Un double de tes clés rangé dans un tiroir',
    simpleDefinition:
      'Copier tes créations importantes sur une clé USB débranchée pour ne jamais les perdre en cas de panne ou de virus.',
    realExample: 'Sauvegarder ses jeux Scratch sur une clé USB rangée dans le bureau.',
    relatedLab: 'Coffre de Secours',
    relatedLabId: 'backup',
  },
  {
    id: 'gl-terminal',
    term: 'Terminal (Ligne de commande)',
    category: 'Code',
    analogyTitle: 'Parler directement à l’ordinateur au clavier',
    simpleDefinition:
      'Une fenêtre texte où l’on tape de courtes commandes précises (comme ls ou cat) au lieu de cliquer avec la souris.',
    realExample: 'Taper « ls » pour afficher la liste des fichiers d’un dossier.',
    relatedLab: 'Mini-Terminal',
    relatedLabId: 'terminal',
  },
  {
    id: 'gl-ctf',
    term: 'CTF (Capture The Flag)',
    category: 'Sécurité',
    analogyTitle: 'Une chasse au trésor informatique légale',
    simpleDefinition:
      'Un jeu d’énigmes cyber où l’on cherche un petit code caché (le « drapeau ») sur un terrain d’entraînement autorisé.',
    realExample: 'Déchiffrer un indice dans un faux dossier secret pour trouver FLAG{...}.',
    relatedLab: 'CTF Junior',
    relatedLabId: 'ctf',
  },
];

export interface DailyExpressChallenge {
  id: string;
  theme: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  recommendedLabId: LabId;
  recommendedLabLabel: string;
}

export const DAILY_EXPRESS_CHALLENGES: DailyExpressChallenge[] = [
  {
    id: 'daily-1',
    theme: 'Mot de passe malin',
    question:
      'Tu dois choisir un mot de passe pour ton jeu préféré. Lequel sera le plus difficile à deviner pour un robot ?',
    options: [
      'Prenom2017',
      'Loup-Vert-Saute-42!',
      '123456789',
    ],
    correctIndex: 1,
    explanation:
      'Une phrase longue avec 3 mots rigolos, des majuscules, un chiffre et un symbole est à la fois super solide et facile à retenir !',
    recommendedLabId: 'password',
    recommendedLabLabel: 'Mots de passe',
  },
  {
    id: 'daily-2',
    theme: 'Cookies & vie privée',
    question:
      'Un site de coloriages affiche un énorme bouton vert « TOUT ACCEPTER » et un petit lien gris « Continuer sans accepter ». Que choisis-tu ?',
    options: [
      'Le gros bouton vert parce qu’il est plus joli',
      '« Continuer sans accepter » pour bloquer les traceurs publicitaires',
      'Je ferme l’ordinateur pour toujours',
    ],
    correctIndex: 1,
    explanation:
      'Les sites utilisent souvent des boutons géants colorés (dark patterns) pour t’inciter à accepter les traceurs pub. Le lien discret te protège mieux !',
    recommendedLabId: 'cookies',
    recommendedLabLabel: 'Piège des Cookies',
  },
  {
    id: 'daily-3',
    theme: 'Chat de jeu en ligne',
    question:
      'Dans un jeu en ligne, un inconnu te propose un skin ultra-rare si tu lui donnes le nom de ton école. Quel est le bon réflexe ?',
    options: [
      'Je lui donne juste le nom de ma ville',
      'Je refuse, je le bloque/signale et je préviens un parent',
      'Je lui donne mon prénom pour être poli',
    ],
    correctIndex: 1,
    explanation:
      'Un vrai joueur n’a jamais besoin de ton école, de ta ville ou de ton prénom. Bloquer, signaler et prévenir un parent est le réflexe de champion !',
    recommendedLabId: 'moderator',
    recommendedLabLabel: 'Super-Modérateur',
  },
  {
    id: 'daily-4',
    theme: 'Sauvegarde hors-ligne',
    question:
      'Tu viens de finir un super jeu Scratch que tu veux protéger contre une panne ou un virus farceur. Où le sauvegarder ?',
    options: [
      'Sur une clé USB que je débranche ensuite pour la ranger',
      'Uniquement dans la corbeille de l’ordinateur',
      'Nulle part, un ordinateur ne tombe jamais en panne',
    ],
    correctIndex: 0,
    explanation:
      'Une copie sur une clé USB débranchée hors-ligne est intouchable par un virus : c’est ton coffre de secours !',
    recommendedLabId: 'backup',
    recommendedLabLabel: 'Coffre de Secours',
  },
  {
    id: 'daily-5',
    theme: 'Code Binaire',
    question:
      'Comment un ordinateur stocke-t-il vraiment une photo, une musique ou ton prénom dans sa mémoire ?',
    options: [
      'Avec de minuscules crayons de couleur',
      'Avec des suites de 0 et de 1 (le code binaire)',
      'Uniquement en français écrit à la main',
    ],
    correctIndex: 1,
    explanation:
      'Dans un ordinateur, tout est traduit en 0 (éteint) et 1 (allumé). Viens dessiner en binaire dans le Mini-Labo !',
    recommendedLabId: 'binary',
    recommendedLabLabel: 'Pixel Art Binaire',
  },
  {
    id: 'daily-6',
    theme: 'Permissions tablette',
    question:
      'Une nouvelle appli « Calculatrice magique » demande l’accès à ta caméra, ton micro et ta position GPS. Que fais-tu ?',
    options: [
      'J’accepte tout pour aller plus vite',
      'Je refuse ces accès inutiles et je demande à un parent',
      'Je donne seulement mon GPS',
    ],
    correctIndex: 1,
    explanation:
      'Une calculatrice n’a jamais besoin de ta caméra ni de ton GPS ! Toujours vérifier si la demande est logique.',
    recommendedLabId: 'permissions',
    recommendedLabLabel: 'Permissions Appli',
  },
  {
    id: 'daily-7',
    theme: 'Inspecteur d’adresse web',
    question:
      'Laquelle de ces adresses appartient vraiment au site officiel de Scratch ?',
    options: [
      'https://scratch.mit.edu/projects/',
      'http://scratch.mit.edu.cadeaux-gratuits.xyz/',
      'http://scr4tch-gratuit.net/',
    ],
    correctIndex: 0,
    explanation:
      'Le vrai propriétaire se lit juste avant le premier « / » : scratch.mit.edu ! Les deux autres sont des faux sites.',
    recommendedLabId: 'url',
    recommendedLabLabel: 'Inspecteur URL',
  },
  {
    id: 'daily-8',
    theme: 'Esprit critique',
    question:
      'Une vidéo incroyable affirme qu’on a trouvé un dragon vivant dans ton quartier hier soir. Que fais-tu avant de la partager ?',
    options: [
      'Je la renvoie vite à tous mes amis',
      'Je vérifie la source avec un parent pour voir si c’est un montage ou une IA',
      'J’y crois dès qu’il y a beaucoup de « J’aime »',
    ],
    correctIndex: 1,
    explanation:
      'Le nombre de vues ne prouve jamais qu’une info est vraie : vérifier la source avant de partager est un vrai super-pouvoir.',
    recommendedLabId: 'fakevsreal',
    recommendedLabLabel: 'Vrai ou Truqué',
  },
];

export interface DuelQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  tip: string;
}

export const DUEL_QUESTIONS: DuelQuestion[] = [
  {
    id: 'duel-1',
    category: 'Mots de passe',
    question: 'Qu’est-ce qui rend un mot de passe le plus solide contre un robot ?',
    options: [
      'Sa longueur (au moins 12 caractères variés)',
      'Utiliser son prénom à l’envers',
      'Le même mot court sur tous les sites',
    ],
    correctIndex: 0,
    tip: 'Chaque caractère ajouté multiplie exponentiellement le nombre de combinaisons possibles.',
  },
  {
    id: 'duel-2',
    category: 'Phishing',
    question: 'Quel est l’indice numéro 1 d’un message de phishing ?',
    options: [
      'Il dit bonjour poliment',
      'Il crée une fausse urgence pour faire cliquer sans réfléchir',
      'Il parle de la météo',
    ],
    correctIndex: 1,
    tip: 'L’urgence (« vite avant 5 minutes ! ») sert à court-circuiter notre esprit critique.',
  },
  {
    id: 'duel-3',
    category: 'Vie privée photo',
    question: 'Quelle information invisible peut se cacher dans une photo prise au smartphone ?',
    options: [
      'Les coordonnées GPS du lieu où la photo a été prise',
      'La note de ton dernier contrôle de maths',
      'Le goût de ton goûter',
    ],
    correctIndex: 0,
    tip: 'Les métadonnées EXIF enregistrent souvent l’heure, l’appareil et parfois le lieu GPS.',
  },
  {
    id: 'duel-4',
    category: 'Cookies',
    question: 'Sur une bannière cookies, quelle option protège le mieux ta vie privée ?',
    options: [
      'Le gigantesque bouton vert « Tout accepter »',
      '« Continuer sans accepter » ou « Tout refuser »',
      'Cliquer au hasard trois fois',
    ],
    correctIndex: 1,
    tip: 'Refuser les traceurs publicitaires n’empêche pas de lire le site et protège tes données.',
  },
  {
    id: 'duel-5',
    category: 'Code Binaire',
    question: 'Avec quels deux chiffres fonctionne la mémoire de tous les ordinateurs ?',
    options: ['1 et 9', '0 et 1', '3 et 7'],
    correctIndex: 1,
    tip: 'Le binaire utilise uniquement 0 (courant coupé) et 1 (courant allumé).',
  },
  {
    id: 'duel-6',
    category: 'Modération',
    question: 'Un inconnu t’insulte ou te demande ton adresse dans un jeu. Que fais-tu ?',
    options: [
      'Je l’insulte plus fort',
      'Je bloque, je signale et j’appelle un parent',
      'Je lui donne juste ma rue',
    ],
    correctIndex: 1,
    tip: 'Ne jamais répondre aux provocations : bloquer, signaler et en parler à un adulte.',
  },
  {
    id: 'duel-7',
    category: 'Hacking éthique',
    question: 'Quelle est la règle d’or absolue d’un hacker éthique ?',
    options: [
      'Toujours avoir une autorisation écrite ou tester uniquement ses propres projets',
      'Essayer de deviner le mot de passe de ses copains',
      'Cacher les bugs pour tricher plus vite',
    ],
    correctIndex: 0,
    tip: 'Sans autorisation, ce n’est plus du jeu ni de l’éthique : on protège et on respecte les autres.',
  },
];

export interface UnpluggedCard {
  id: string;
  duration: string;
  players: string;
  title: string;
  prompt: string;
  parentTip: string;
}

export const UNPLUGGED_CARDS: UnpluggedCard[] = [
  {
    id: 'unp-1',
    duration: '5 min',
    players: '2+ joueurs',
    title: 'Le Robot de la Cuisine (Algorithme)',
    prompt:
      'L’enfant devient un « programmeur » et le parent joue un robot très obéissant (mais un peu bêta !) qui doit beurrer une tartine. Si l’enfant oublie de dire « ouvre le pot », le robot tape dessus avec le couteau !',
    parentTip:
      'Fou rire garanti ! Cela montre concrètement pourquoi un ordinateur exécute exactement nos instructions, rien de plus.',
  },
  {
    id: 'unp-2',
    duration: '5 min',
    players: 'À table ou en voiture',
    title: 'Chasse au Faux Cadeau (Détecteur d’arnaques)',
    prompt:
      'À tour de rôle, inventez une annonce soit totalement honnête, soit complètement piégée (« Gagne un vélo en or si tu me donnes la clé de ta maison ! »). L’autre doit trouver les 2 indices qui trahissent le piège.',
    parentTip:
      'Inverser les rôles et laisser votre enfant inventer des pièges lui fait comprendre instantanément les ficelles du phishing.',
  },
  {
    id: 'unp-3',
    duration: '5 min',
    players: '2 joueurs',
    title: 'Téléphone secret en Code +1',
    prompt:
      'Choisissez un mot court (ex. CHAT) et décalez chaque lettre d’un cran dans l’alphabet (DIBU). L’autre doit retrouver le mot secret de tête ou sur un coin de nappe !',
    parentTip:
      'Idéal avec la Roue de César papier imprimée depuis l’onglet Ceintures & Kit A4.',
  },
  {
    id: 'unp-4',
    duration: '5 min',
    players: 'En famille',
    title: 'Qui a besoin de cette info ?',
    prompt:
      'Cite un personnage (le boulanger, le maître d’école, un joueur inconnu sur Internet) et une info (ton prénom, ton adresse, ton mot de passe). Pouce en haut si c’est logique, pouce en bas si c’est privé !',
    parentTip:
      'Aide les enfants de 9 ans à sentir intuitivement la notion de vie privée et de permissions d’applis.',
  },
];

export interface HomeSecurityItem {
  id: string;
  area: string;
  title: string;
  detail: string;
}

export const HOME_SECURITY_CHECKLIST: HomeSecurityItem[] = [
  {
    id: 'home-1',
    area: 'Ordinateur familial',
    title: 'Créer une session enfant standard (non-administrateur)',
    detail:
      'Empêche l’installation accidentelle de logiciels ou de fausses extensions sans l’accord du parent.',
  },
  {
    id: 'home-2',
    area: 'Comptes de jeux',
    title: 'Activer la double authentification (2FA) et un code PIN parental',
    detail:
      'Protège ses comptes Scratch, Roblox ou console contre les vols de compte et les achats involontaires.',
  },
  {
    id: 'home-3',
    area: 'Navigateur web',
    title: 'Ajouter un bloqueur de pubs fiable & favoris directs',
    detail:
      'Mettre Interland, Scratch et CodeCombat en favoris évite les fautes de frappe menant vers de faux sites.',
  },
  {
    id: 'home-4',
    area: 'Chats & réseaux',
    title: 'Régler les discussions en mode « Amis connus uniquement »',
    detail:
      'Limite les messages privés venant d’inconnus tout en expliquant ensemble comment bloquer et signaler.',
  },
  {
    id: 'home-5',
    area: 'Mises à jour',
    title: 'Vérifier les mises à jour automatiques de la tablette / du PC',
    detail:
      'Les mises à jour ferment les petites failles de sécurité découvertes par les chercheurs.',
  },
  {
    id: 'home-6',
    area: 'Sauvegarde',
    title: 'Copier ses créations préférées sur une clé USB de secours',
    detail:
      'Un petit rituel mensuel qui lui apprend la valeur des sauvegardes hors-ligne.',
  },
];

export interface ShortSessionPreset {
  id: string;
  theme: 'decouverte' | 'logique' | 'code';
  themeLabel: string;
  title: string;
  labId: LabId;
  labLabel: string;
  platformActivity: string;
  unpluggedQuestion: string;
}

export const SHORT_SESSIONS: ShortSessionPreset[] = [
  {
    id: 'ses-1',
    theme: 'decouverte',
    themeLabel: 'Découverte 9 ans',
    title: 'Bouclier Mots de Passe & Interland',
    labId: 'password',
    labLabel: 'Défi « Coffre à mots de passe » (inventer une phrase incassable)',
    platformActivity:
      'Lancez « La Tour aux Trésors » sur Interland pendant 10 minutes en lisant les indices à deux.',
    unpluggedQuestion:
      'Si tu devais inventer une phrase secrète rigolote avec ton animal préféré et un nombre, laquelle choisirais-tu ?',
  },
  {
    id: 'ses-2',
    theme: 'decouverte',
    themeLabel: 'Découverte 9 ans',
    title: 'Détective Anti-Phishing & Cookies',
    labId: 'cookies',
    labLabel: 'Défi « Le Piège des Cookies » (repérer les boutons piégés)',
    platformActivity:
      'Faites une petite partie de CyberSprinters ou parcourez « La Rivière de la Réalité » sur Interland.',
    unpluggedQuestion:
      'Pourquoi un site met-il parfois le bouton « Tout accepter » en énorme vert et « Refuser » en tout petit gris ?',
  },
  {
    id: 'ses-3',
    theme: 'decouverte',
    themeLabel: 'Découverte 9 ans',
    title: 'Super-Modérateur & Pseudo Malin',
    labId: 'moderator',
    labLabel: 'Défi « Super-Modérateur du Chat » (bloquer, signaler, prévenir)',
    platformActivity:
      'Vérifiez ensemble les réglages de confidentialité de son jeu préféré pour voir qui peut lui écrire.',
    unpluggedQuestion:
      'Que dirais-tu à un copain qui hésite à dire à ses parents qu’il a reçu un message bizarre dans un jeu ?',
  },
  {
    id: 'ses-4',
    theme: 'logique',
    themeLabel: 'Logique & Scratch',
    title: 'Pixel Art Binaire (0 et 1) & Code.org',
    labId: 'binary',
    labLabel: 'Défi « Pixel Art & Code Binaire » (dessiner avec des 0 et des 1)',
    platformActivity:
      'Enchaînez avec 5 niveaux d’énigmes sur Code.org pour entraîner la logique pas à pas.',
    unpluggedQuestion:
      'Comment pourrais-tu m’envoyer un dessin secret sur une feuille à carreaux en utilisant seulement des 0 et des 1 ?',
  },
  {
    id: 'ses-5',
    theme: 'logique',
    themeLabel: 'Logique & Scratch',
    title: 'Pare-feu & Coffre-fort Scratch',
    labId: 'firewall',
    labLabel: 'Défi « Pare-feu en blocs » (logique SI… ALORS…)',
    platformActivity:
      'Ouvrez Scratch et commencez le projet « Coffre-fort à 3 essais » depuis l’onglet Projets de l’Atelier.',
    unpluggedQuestion:
      'Pourquoi un coffre qui se bloque 10 secondes après 3 erreurs gêne-t-il un robot beaucoup plus qu’un humain ?',
  },
  {
    id: 'ses-6',
    theme: 'logique',
    themeLabel: 'Logique & Scratch',
    title: 'Cryptographie & Coffre de Secours',
    labId: 'backup',
    labLabel: 'Défi « Le Jeu du Coffre de Secours » (sauvegarde hors-ligne)',
    platformActivity:
      'Décodez un message sur la Roue de César puis sauvegardez un vrai projet Scratch sur une clé USB.',
    unpluggedQuestion:
      'Pourquoi faut-il débrancher la clé USB une fois la sauvegarde terminée ?',
  },
  {
    id: 'ses-7',
    theme: 'code',
    themeLabel: 'CodeCombat & Roblox',
    title: 'Premières commandes Python & Bug Bounty',
    labId: 'bugbounty',
    labLabel: 'Défi « Faille du jeu » (réparer un bug de boutique)',
    platformActivity:
      'Sur CodeCombat (en Python), réussissez 3 niveaux du Donjon de Kithgard avec l’autocomplétion.',
    unpluggedQuestion:
      'Si tu trouves une faille qui permet de tricher dans un jeu, quelle est la différence entre un tricheur et un hacker éthique ?',
  },
  {
    id: 'ses-8',
    theme: 'code',
    themeLabel: 'CodeCombat & Roblox',
    title: 'Terminal Linux & Chasse au drapeau CTF',
    labId: 'terminal',
    labLabel: 'Défi « Initiation Linux — Mini-Terminal » (ls, cd, cat)',
    platformActivity:
      'Dans Roblox Studio, observez ensemble la fiche « Porte secrète anti-triche côté serveur » ou testez le CTF Junior.',
    unpluggedQuestion:
      'Pourquoi les experts en cybersécurité aiment-ils taper des commandes courtes (ls, cat) au clavier ?',
  },
];

export interface BeltQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CyberBeltExam {
  id: BeltId;
  name: string;
  shortName: string;
  colorHex: string;
  borderHex: string;
  badgeTextHex: string;
  subtitle: string;
  questions: BeltQuestion[];
}

export const CYBER_BELTS: CyberBeltExam[] = [
  {
    id: 'blanche',
    name: 'Ceinture Blanche',
    shortName: 'Blanche',
    colorHex: '#FFFFFF',
    borderHex: '#C5D6CE',
    badgeTextHex: '#132620',
    subtitle: 'Les bases du bouclier : mots de passe, pseudo & réflexes',
    questions: [
      {
        question: 'Quel est le meilleur mot de passe parmi ces trois ?',
        options: ['leo2017', 'Dragon-Vert-Danse-42!', 'azerty123'],
        correctIndex: 1,
        explanation: 'Long, varié et sans aucune info personnelle : parfait !',
      },
      {
        question: 'Quel pseudo est le plus malin pour un jeu en ligne ?',
        options: ['LucasDupontParis9ans', 'RenardAstucieux77', 'EcoleJulesVerne'],
        correctIndex: 1,
        explanation: 'Un bon pseudo est rigolo et ne révèle ni ton nom, ni ton âge, ni ton école.',
      },
      {
        question: 'Un message promet 5 000 pièces gratuites si tu donnes ton mot de passe. Que fais-tu ?',
        options: ['Je l’envoie vite', 'Je refuse et je préviens un parent', 'Je donne juste la moitié'],
        correctIndex: 1,
        explanation: 'Un vrai jeu ne demande jamais ton mot de passe en échange d’un cadeau.',
      },
      {
        question: 'Si tu cliques par erreur sur un lien bizarre, quel est le meilleur réflexe ?',
        options: [
          'Je cache la tablette sous mon lit',
          'Je vais tout de suite montrer à un parent sans paniquer',
          'Je clique encore dessus pour voir',
        ],
        correctIndex: 1,
        explanation: 'En parler calmement à un parent permet de vérifier et protéger tout de suite !',
      },
      {
        question: 'À quoi sert la double authentification (2FA) ?',
        options: [
          'À ajouter un code secret temporaire en plus du mot de passe',
          'À rendre les graphismes du jeu plus lumineux',
          'À partager son compte avec des inconnus',
        ],
        correctIndex: 0,
        explanation: 'C’est une deuxième serrure qui protège ton compte même si ton mot de passe fuitait.',
      },
    ],
  },
  {
    id: 'jaune',
    name: 'Ceinture Jaune',
    shortName: 'Jaune',
    colorHex: '#FACC15',
    borderHex: '#CA8A04',
    badgeTextHex: '#713F12',
    subtitle: 'Anti-pièges : URL, cookies, Wi-Fi & modération',
    questions: [
      {
        question: 'Où lit-on le vrai nom du site dans une adresse web ?',
        options: [
          'Tout à la fin après les /',
          'Juste avant le premier / (ex. scratch.mit.edu)',
          'Dans la couleur du bouton',
        ],
        correctIndex: 1,
        explanation: 'Le vrai propriétaire du site est toujours juste avant le premier « / ».',
      },
      {
        question: 'Sur une bannière de cookies, comment éviter les traceurs publicitaires ?',
        options: [
          'Cliquer sur « Continuer sans accepter » ou « Tout refuser »',
          'Cliquer sur le plus gros bouton vert',
          'Éteindre le Wi-Fi de la maison',
        ],
        correctIndex: 0,
        explanation: 'Les gros boutons verts sont souvent des dark patterns : le lien discret te protège !',
      },
      {
        question: 'Un joueur inconnu t’insulte dans le chat. Quelle est la réaction de champion ?',
        options: [
          'Lui répondre méchamment',
          'Le bloquer, le signaler et prévenir un adulte',
          'Lui donner ton numéro de téléphone',
        ],
        correctIndex: 1,
        explanation: 'Bloquer + signaler + prévenir un parent coupe court au problème.',
      },
      {
        question: 'Peut-on faire confiance à un Wi-Fi public ouvert sans cadenas pour un mot de passe ?',
        options: [
          'Oui, tous les Wi-Fi gratuits sont privés',
          'Non, il vaut mieux attendre un réseau sûr ou la 4G/5G des parents',
          'Seulement si le nom contient le mot GRATUIT',
        ],
        correctIndex: 1,
        explanation: 'Sur un Wi-Fi public ouvert, on évite de se connecter à des comptes importants.',
      },
      {
        question: 'Une appli de coloriage demande accès à tes contacts et ton micro. Que fais-tu ?',
        options: [
          'Je refuse ces permissions inutiles',
          'J’accepte tout les yeux fermés',
          'Je lui donne aussi ma position GPS',
        ],
        correctIndex: 0,
        explanation: 'On n’accorde que les permissions réellement utiles à l’application.',
      },
    ],
  },
  {
    id: 'verte',
    name: 'Ceinture Verte',
    shortName: 'Verte',
    colorHex: '#22C55E',
    borderHex: '#15803D',
    badgeTextHex: '#14532D',
    subtitle: 'Logique, pare-feu, code binaire & vie privée photo',
    questions: [
      {
        question: 'Quel est le rôle d’un pare-feu (firewall) ?',
        options: [
          'Filtrer les connexions pour bloquer les menaces et laisser passer les fichiers sûrs',
          'Refroidir le ventilateur de l’ordinateur',
          'Accélérer la vitesse des vidéos',
        ],
        correctIndex: 0,
        explanation: 'Le pare-feu applique des règles SI… ALORS… à l’entrée de ton appareil.',
      },
      {
        question: 'Que sont les métadonnées EXIF d’une photo ?',
        options: [
          'Des filtres de couleur rigolos',
          'Des infos invisibles comme la date, l’appareil et parfois le lieu GPS',
          'Le cadre autour de la photo',
        ],
        correctIndex: 1,
        explanation: 'Nettoyer les métadonnées EXIF évite de dévoiler où l’on habite.',
      },
      {
        question: 'Dans le langage binaire de l’ordinateur, que signifient 0 et 1 ?',
        options: [
          'Éteint (0) et Allumé (1)',
          'Rouge et Bleu uniquement',
          'Vrai et Peut-être',
        ],
        correctIndex: 0,
        explanation: 'Tous les pixels, lettres et sons sont codés avec des suites de 0 et de 1.',
      },
      {
        question: 'Quelle est la meilleure façon de protéger ton jeu Scratch contre un virus ou une panne ?',
        options: [
          'Ne jamais le sauvegarder',
          'En garder une copie sur une clé USB débranchée hors-ligne',
          'Le renommer en secret.exe',
        ],
        correctIndex: 1,
        explanation: 'Une sauvegarde hors-ligne débranchée est hors de portée des virus !',
      },
      {
        question: 'Une vidéo sur Internet montre un chat qui parle français parfaitement. Que penses-tu ?',
        options: [
          'C’est forcément vrai parce qu’elle a 1 million de vues',
          'C’est probablement un montage ou une IA : je vérifie avant de partager',
          'Je dois l’envoyer à toute ma classe',
        ],
        correctIndex: 1,
        explanation: 'Toujours activer son esprit critique face aux contenus trop incroyables !',
      },
    ],
  },
  {
    id: 'bleue',
    name: 'Ceinture Bleue',
    shortName: 'Bleue',
    colorHex: '#3B82F6',
    borderHex: '#1D4ED8',
    badgeTextHex: '#1E3A8A',
    subtitle: 'Cryptographie, HTTPS, empreintes SHA-256 & stéganographie',
    questions: [
      {
        question: 'Avec la Roue de César (décalage +1), que devient le mot « BON » ?',
        options: ['CPO', 'ANM', 'BON'],
        correctIndex: 0,
        explanation: 'B→C, O→P, N→O : bien joué !',
      },
      {
        question: 'Que protège le cadenas HTTPS sur un site web ?',
        options: [
          'Il chiffre les données pendant leur voyage entre ton navigateur et le site',
          'Il garantit que le site vend des jouets gratuits',
          'Il bloque les publicités vidéo',
        ],
        correctIndex: 0,
        explanation: 'HTTPS place tes messages dans un tunnel chiffré illisible en chemin.',
      },
      {
        question: 'Que se passe-t-il si on change une seule lettre dans une empreinte SHA-256 ?',
        options: [
          'Rien ne change',
          'Une seule lettre change à la fin',
          'Toute l’empreinte change complètement (effet avalanche)',
        ],
        correctIndex: 2,
        explanation: 'L’effet avalanche rend les empreintes SHA-256 parfaites pour vérifier qu’un fichier n’a pas été modifié.',
      },
      {
        question: 'Qu’est-ce que la stéganographie ?',
        options: [
          'Dessiner des dinosaures en 3D',
          'Cacher un message secret à l’intérieur d’une image ou d’un fichier ordinaire',
          'Effacer son historique',
        ],
        correctIndex: 1,
        explanation: 'La stéganographie dissimule l’existence même du secret dans un support banal.',
      },
      {
        question: 'Un QR code collé par-dessus une affiche dans la rue te mène vers un site bizarre. Que fais-tu ?',
        options: [
          'Je vérifie toujours l’adresse affichée avant d’ouvrir le lien',
          'Je clique immédiatement sans regarder',
          'Je tape mon mot de passe dessus',
        ],
        correctIndex: 0,
        explanation: 'Un QR code n’est qu’un lien déguisé en carrés : on inspecte toujours son URL !',
      },
    ],
  },
  {
    id: 'noire',
    name: 'Ceinture Noire',
    shortName: 'Noire',
    colorHex: '#132620',
    borderHex: '#0B1713',
    badgeTextHex: '#FFFFFF',
    subtitle: 'Terminal Linux, Bug Bounty & Charte du Hacker Éthique',
    questions: [
      {
        question: 'Dans un terminal Linux, quelle commande affiche la liste des fichiers du dossier ?',
        options: ['ls', 'hello', 'ouvre'],
        correctIndex: 0,
        explanation: '« ls » signifie « list » : c’est la première commande de tout explorateur Linux !',
      },
      {
        question: 'Dans un terminal Linux, quelle commande lit le contenu d’un petit fichier texte ?',
        options: ['cat', 'dog', 'bird'],
        correctIndex: 0,
        explanation: '« cat » affiche le texte d’un fichier directement dans le terminal.',
      },
      {
        question: 'Tu repères un bug dans un jeu qui permet d’acheter des objets à prix négatif. Que fait un hacker éthique ?',
        options: [
          'Il en profite en cachette pour avoir plein d’or',
          'Il signale gentiment la faille aux créateurs pour qu’ils la réparent',
          'Il vend l’astuce dans le chat',
        ],
        correctIndex: 1,
        explanation: 'Le Bug Bounty responsable aide à rendre les jeux plus justes et plus sûrs pour tous !',
      },
      {
        question: 'Pourquoi un jeu en ligne vérifie-t-il les achats côté serveur plutôt que côté joueur ?',
        options: [
          'Parce que le joueur ne peut pas truquer le serveur',
          'Parce que le serveur a un plus grand écran',
          'Juste pour faire joli',
        ],
        correctIndex: 0,
        explanation: 'La règle d’or du développement sécurisé : ne jamais faire confiance aveuglément aux données du client.',
      },
      {
        question: 'Quand a-t-on le droit de tester la sécurité d’un site ou d’un ordinateur ?',
        options: [
          'Uniquement quand c’est le nôtre ou sur un terrain d’entraînement autorisé',
          'N’importe quand si c’est pour rigoler',
          'Quand un copain a oublié de fermer sa session',
        ],
        correctIndex: 0,
        explanation: 'Respect, autorisation et bienveillance : tu es un vrai Cyber-Explorateur Éthique !',
      },
    ],
  },
];

export interface PrintableRiddleCard {
  id: string;
  number: number;
  theme: string;
  question: string;
  answer: string;
}

export const PRINTABLE_RIDDLE_CARDS: PrintableRiddleCard[] = [
  {
    id: 'rc-1',
    number: 1,
    theme: 'Mot de passe',
    question: 'Pourquoi « Panda-Velo-Lune-42! » est-il meilleur que « 12345678 » ?',
    answer: 'Il est long, varié et ne figure dans aucun dictionnaire de robots.',
  },
  {
    id: 'rc-2',
    number: 2,
    theme: 'Phishing',
    question: 'Quels sont les 3 indices qui trahissent souvent un message piège ?',
    answer: 'L’urgence, la peur (ou un cadeau trop beau) et une adresse web bizarre.',
  },
  {
    id: 'rc-3',
    number: 3,
    theme: 'Cookies',
    question: 'Que vaut-il mieux choisir sur une bannière de cookies pub ?',
    answer: '« Continuer sans accepter » ou « Tout refuser » pour bloquer les traceurs.',
  },
  {
    id: 'rc-4',
    number: 4,
    theme: 'Binaire',
    question: 'Quels sont les deux seuls chiffres utilisés par la mémoire d’un ordinateur ?',
    answer: '0 (éteint) et 1 (allumé).',
  },
  {
    id: 'rc-5',
    number: 5,
    theme: 'Code César',
    question: 'Avec un décalage de +1 sur la Roue de César, que donne le mot « AMI » ?',
    answer: 'BNJ (A→B, M→N, I→J).',
  },
  {
    id: 'rc-6',
    number: 6,
    theme: 'Chat de jeu',
    question: 'Un inconnu te demande ton école contre un cadeau. Quel est ton réflexe ?',
    answer: 'Je refuse, je bloque/signale et j’en parle à un parent.',
  },
  {
    id: 'rc-7',
    number: 7,
    theme: 'Sauvegarde',
    question: 'Pourquoi débrancher sa clé USB après avoir sauvegardé ses projets Scratch ?',
    answer: 'Hors-ligne, aucun virus ni erreur ne peut effacer ou bloquer la copie.',
  },
  {
    id: 'rc-8',
    number: 8,
    theme: 'Éthique',
    question: 'Quelle est la règle numéro 1 d’un vrai hacker éthique ?',
    answer: 'Toujours respecter la loi, demander l’autorisation et utiliser son savoir pour aider.',
  },
];
