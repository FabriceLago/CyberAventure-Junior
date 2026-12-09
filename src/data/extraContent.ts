export interface GuidedProject {
  id: string;
  platform: 'Scratch' | 'Roblox Studio' | 'Python';
  difficulty: 'Débutant (9 ans)' | 'Intermédiaire (10+ ans)';
  duration: string;
  title: string;
  cyberConcept: string;
  summary: string;
  steps: string[];
  codeLabel: string;
  codeSnippet: string;
  whyItMatters: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: 'Sécurité' | 'Internet' | 'Code';
  analogyTitle: string;
  simpleDefinition: string;
  realExample: string;
  relatedLab?: string;
  relatedLabId?:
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
    | 'fakevsreal';
}

export interface DailyExpressChallenge {
  id: string;
  theme: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  recommendedLabId:
    | 'password'
    | 'phishing'
    | 'url'
    | 'twofactor'
    | 'photo'
    | 'permissions'
    | 'wifi'
    | 'qrcode'
    | 'fakevsreal'
    | 'sha256'
    | 'stego'
    | 'terminal';
  recommendedLabLabel: string;
}

export interface UnpluggedCard {
  id: string;
  title: string;
  duration: string;
  players: string;
  prompt: string;
  parentTip: string;
}

export const GUIDED_PROJECTS: GuidedProject[] = [
  {
    id: 'proj-scratch-vault',
    platform: 'Scratch',
    difficulty: 'Débutant (9 ans)',
    duration: '20 min',
    title: 'Le coffre-fort à 3 essais',
    cyberConcept: 'Protection contre la force brute',
    summary:
      'Un gardien bloque l’accès au trésor : le joueur a seulement 3 tentatives pour taper le bon code secret avant que le coffre ne se verrouille.',
    steps: [
      'Crée deux variables dans Scratch : « code_secret » et « essais_restants ».',
      'Quand le drapeau vert est cliqué, mets « code_secret » à « Tortue42! » et « essais_restants » à 3.',
      'Ajoute une boucle « répéter jusqu’à essais_restants = 0 » qui demande le mot de passe.',
      'Si la réponse est égale à « code_secret », affiche « Coffre ouvert ! » et stoppe tout. Sinon, retire 1 à « essais_restants ».',
      'Après la boucle, si « essais_restants = 0 », fais sonner une alarme : le coffre est bloqué !',
    ],
    codeLabel: 'Pseudo-blocs Scratch à reproduire',
    codeSnippet: `quand [drapeau vert] est cliqué
  mettre [code_secret] à [Tortue42!]
  mettre [essais_restants] à [3]
  répéter jusqu'à <(essais_restants) = [0]>
    demander [Quel est le code secret ?] et attendre
    si <(réponse) = (code_secret)> alors
      dire [Bravo ! Coffre ouvert !] pendant (2) secondes
      stopper [tout]
    sinon
      ajouter (-1) à [essais_restants]
      dire (regrouper [Faux ! Essais restants : ] et (essais_restants)) pendant (2) secondes
  dire [Alarme ! Trop d'essais ratés, coffre verrouillé.]`,
    whyItMatters:
      'C’est exactement le mécanisme qui bloque un téléphone ou un compte après plusieurs faux mots de passe pour stopper les robots pirates.',
  },
  {
    id: 'proj-scratch-caesar',
    platform: 'Scratch',
    difficulty: 'Débutant (9 ans)',
    duration: '25 min',
    title: 'Ma machine à chiffrer (César)',
    cyberConcept: 'Chiffrement par décalage',
    summary:
      'Fabrique un robot qui transforme chaque lettre d’un mot en décalant sa position dans l’alphabet, comme dans le Mini-Labo.',
    steps: [
      'Crée une variable « alphabet » contenant « ABCDEFGHIJKLMNOPQRSTUVWXYZ ».',
      'Crée les variables « mot », « resultat », « cle » (ex. 3) et « i » (position de la lettre).',
      'Demande un mot en majuscules, puis parcours chaque lettre avec une boucle « répéter longueur de mot fois ».',
      'Trouve la position de la lettre dans « alphabet », ajoute « cle » (modulo 26), puis ajoute la nouvelle lettre à « resultat ».',
      'Affiche le message codé pour que tes parents essaient de le déchiffrer !',
    ],
    codeLabel: 'Logique des blocs Scratch',
    codeSnippet: `mettre [alphabet] à [ABCDEFGHIJKLMNOPQRSTUVWXYZ]
mettre [cle] à [3]
demander [Écris un mot en MAJUSCULES :] et attendre
mettre [resultat] à []
mettre [i] à [1]
répéter (longueur de (réponse)) fois
  // Trouver l'index de la lettre i dans alphabet, puis décaler de +cle
  mettre [resultat] à (regrouper (resultat) et (nouvelle_lettre))
  ajouter (1) à [i]
dire (regrouper [Message secret : ] et (resultat))`,
    whyItMatters:
      'Ton fils comprend concrètement qu’un algorithme de chiffrement n’est rien de magique : c’est une recette mathématique appliquée lettre par lettre.',
  },
  {
    id: 'proj-roblox-anticheat',
    platform: 'Roblox Studio',
    difficulty: 'Intermédiaire (10+ ans)',
    duration: '30 min',
    title: 'Porte anti-triche côté serveur (Lua)',
    cyberConcept: 'Règle d’or : ne jamais faire confiance au client',
    summary:
      'Dans Roblox, un tricheur peut modifier son propre écran (LocalScript). Voici comment vérifier les pièces d’or sur le serveur avant d’ouvrir une porte.',
    steps: [
      'Ouvre un projet privé dans Roblox Studio et place un bloc nommé « PorteTresor » dans Workspace.',
      'Ajoute un Script (serveur, jamais LocalScript !) dans ServerScriptService.',
      'Crée une vérification serveur : seul un joueur possédant au moins 10 pièces vérifiées par le serveur peut ouvrir la porte.',
      'Explique à ton fils : si la vérification était sur l’ordinateur du joueur, un tricheur pourrait mentir et dire « j’ai 999 pièces ».',
    ],
    codeLabel: 'Script Lua (ServerScriptService)',
    codeSnippet: `-- Placé dans ServerScriptService (vérifié par le serveur)
local porte = workspace:WaitForChild("PorteTresor")
local COUT_ENTREE = 10

porte.Touched:Connect(function(hit)
  local player = game.Players:GetPlayerFromCharacter(hit.Parent)
  if not player then return end

  local leaderstats = player:FindFirstChild("leaderstats")
  local pieces = leaderstats and leaderstats:FindFirstChild("Pieces")

  if pieces and pieces.Value >= COUT_ENTREE then
    porte.CanCollide = false
    porte.Transparency = 0.7
    task.wait(3)
    porte.CanCollide = true
    porte.Transparency = 0
  end
end)`,
    whyItMatters:
      'C’est l’un des principes majeurs de la cybersécurité web et jeu vidéo : toute règle critique doit être validée côté serveur.',
  },
  {
    id: 'proj-python-checker',
    platform: 'Python',
    difficulty: 'Intermédiaire (10+ ans)',
    duration: '15 min',
    title: 'Mini-testeur de mot de passe en Python',
    cyberConcept: 'Validation d’entrée et conditions',
    summary:
      'Un tout premier script Python de 10 lignes, parfait en complément de CodeCombat pour tester si un mot de passe est assez long et contient un chiffre.',
    steps: [
      'Ouvre un éditeur Python simple (comme Thonny ou un éditeur en ligne avec un parent).',
      'Copie le petit programme ci-dessous et exécute-le avec plusieurs essais.',
      'Essaie ensuite de l’améliorer ensemble : ajoute une règle qui vérifie la présence d’un point d’exclamation « ! ».',
    ],
    codeLabel: 'Programme Python (10 lignes)',
    codeSnippet: `mot = input("Teste un mot de passe : ")

assez_long = len(mot) >= 12
a_un_chiffre = any(c.isdigit() for c in mot)

if assez_long and a_un_chiffre:
    print("Solide ! Ce mot de passe résiste bien.")
else:
    print("Trop fragile : vise au moins 12 caractères et un chiffre.")`,
    whyItMatters:
      'Ce premier vrai outil fait le lien direct entre les jeux comme CodeCombat et les scripts d’analyse utilisés plus tard en cybersécurité.',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'term-firewall',
    term: 'Pare-feu (Firewall)',
    category: 'Sécurité',
    analogyTitle: 'Le pont-levis et le gardien du château',
    simpleDefinition:
      'Un programme qui surveille tout ce qui entre et sort de ton ordinateur pour bloquer les visiteurs indésirables.',
    realExample: 'Il laisse passer tes devoirs de l’école mais bloque un fichier inconnu suspect.',
    relatedLab: 'Pare-feu Blocs',
    relatedLabId: 'firewall',
  },
  {
    id: 'term-phishing',
    term: 'Phishing (Hameçonnage)',
    category: 'Sécurité',
    analogyTitle: 'Un loup déguisé en facteur',
    simpleDefinition:
      'Un faux message qui imite un site ou un jeu connu pour te faire peur ou te promettre un cadeau et voler ton mot de passe.',
    realExample: 'Un message promettant 10 000 Robux gratuits si tu donnes ton code secret.',
    relatedLab: 'Anti-Phishing',
    relatedLabId: 'phishing',
  },
  {
    id: 'term-https',
    term: 'HTTPS (Chiffrement)',
    category: 'Internet',
    analogyTitle: 'Une lettre enfermée dans un coffre fermé à clé',
    simpleDefinition:
      'Une façon sécurisée d’envoyer des données sur Internet pour que personne sur le Wi-Fi ne puisse les lire en route.',
    realExample: 'Le petit cadenas dans la barre d’adresse quand on se connecte à un site.',
    relatedLab: 'HTTP vs HTTPS',
    relatedLabId: 'https',
  },
  {
    id: 'term-ctf',
    term: 'CTF (Capture The Flag)',
    category: 'Sécurité',
    analogyTitle: 'Une chasse au trésor d’énigmes numériques',
    simpleDefinition:
      'Un jeu légal où l’on résout des énigmes de logique, de code ou de cryptographie pour découvrir un mot de passe caché appelé « drapeau ».',
    realExample: 'Trouver un code caché dans une page web pour valider FLAG{ETOILE-42}.',
    relatedLab: 'CTF Junior',
    relatedLabId: 'ctf',
  },
  {
    id: 'term-server',
    term: 'Client et Serveur',
    category: 'Internet',
    analogyTitle: 'Le joueur et l’arbitre du match',
    simpleDefinition:
      'Ton ordinateur est le « client » qui demande une action ; le « serveur » est l’ordinateur central qui vérifie les règles du jeu.',
    realExample: 'Dans Roblox Studio, c’est le serveur qui décide si un joueur a vraiment gagné des points.',
    relatedLab: 'Faille du jeu',
    relatedLabId: 'bugbounty',
  },
  {
    id: 'term-binary',
    term: 'Binaire (0 et 1)',
    category: 'Code',
    analogyTitle: 'Une rangée d’interrupteurs allumés ou éteints',
    simpleDefinition:
      'Le langage de base des ordinateurs, composé uniquement de 0 (éteint) et de 1 (allumé) pour coder tous les nombres, textes et images.',
    realExample: 'Le nombre 5 s’écrit 0101 en binaire (4 + 1).',
    relatedLab: 'CTF Junior',
    relatedLabId: 'ctf',
  },
  {
    id: 'term-2fa',
    term: 'Double authentification (2FA)',
    category: 'Sécurité',
    analogyTitle: 'Une porte avec une clé ET un digicode',
    simpleDefinition:
      'Une protection qui demande deux preuves différentes pour se connecter : ton mot de passe + un code temporaire sur le téléphone d’un parent.',
    realExample: 'Même si quelqu’un devine le mot de passe, il reste bloqué dehors.',
    relatedLab: 'Code 2FA',
    relatedLabId: 'twofactor',
  },
  {
    id: 'term-whitehat',
    term: 'Hacker éthique (Chapeau blanc)',
    category: 'Sécurité',
    analogyTitle: 'Le serrurier invité pour tester les serrures',
    simpleDefinition:
      'Un expert qui cherche les failles informatiques AVEC autorisation pour aider à les réparer avant les personnes malveillantes.',
    realExample: 'Les chercheurs qui signalent un bug à un jeu vidéo pour le rendre plus sûr.',
    relatedLab: 'Faille du jeu',
    relatedLabId: 'bugbounty',
  },
  {
    id: 'term-cookie',
    term: 'Cookie (Témoin de connexion)',
    category: 'Internet',
    analogyTitle: 'Le tampon sur la main au parc d’attractions',
    simpleDefinition:
      'Un minuscule fichier déposé par un site pour se souvenir de ta langue ou de ta partie, mais certains servent aussi à suivre ce que tu regardes pour la pub.',
    realExample: 'Refuser les cookies publicitaires évite d’être suivi partout sur Internet.',
  },
  {
    id: 'term-backup',
    term: 'Sauvegarde (Backup)',
    category: 'Sécurité',
    analogyTitle: 'Le double des clés rangé en sécurité',
    simpleDefinition:
      'Une copie de tes dessins, photos ou projets Scratch rangée sur un autre support pour ne rien perdre si l’ordinateur tombe en panne.',
    realExample: 'Exporter son carnet CyberAventure au format JSON sur une clé USB.',
  },
  {
    id: 'term-permissions',
    term: 'Permissions d’application',
    category: 'Sécurité',
    analogyTitle: 'Les clés de chaque pièce de ta maison',
    simpleDefinition:
      'Les autorisations (micro, caméra, GPS, contacts) qu’une appli demande sur tablette. On donne uniquement les clés indispensables !',
    realExample: 'Une lampe torche n’a jamais besoin de lire ton carnet de contacts.',
    relatedLab: 'Permissions applis',
    relatedLabId: 'permissions',
  },
  {
    id: 'term-public-wifi',
    term: 'Wi-Fi public ouvert',
    category: 'Internet',
    analogyTitle: 'Parler fort au milieu d’un café bondé',
    simpleDefinition:
      'Un réseau sans mot de passe (gare, hôtel, parc) où n’importe quel voisin peut écouter ce qui circule sans cadenas HTTPS.',
    realExample: 'Toujours préférer le partage 4G protégé des parents pour se connecter à un jeu.',
    relatedLab: 'Wi-Fi public',
    relatedLabId: 'wifi',
  },
  {
    id: 'term-qrcode',
    term: 'QR Code',
    category: 'Internet',
    analogyTitle: 'Une étiquette magique qui cache un lien',
    simpleDefinition:
      'Un dessin en carrés noirs et blancs que l’appareil photo traduit en texte ou en adresse web. Il faut toujours lire l’adresse avant d’ouvrir.',
    realExample: 'Vérifier qu’un autocollant suspect n’a pas été collé sur une vraie affiche.',
    relatedLab: 'Chasse QR Codes',
    relatedLabId: 'qrcode',
  },
  {
    id: 'term-deepfake',
    term: 'Image IA & Deepfake',
    category: 'Internet',
    analogyTitle: 'Un déguisement numérique ultra-réaliste',
    simpleDefinition:
      'Une photo, vidéo ou voix fabriquée par intelligence artificielle qui peut sembler vraie alors que la scène n’a jamais existé.',
    realExample: 'Repérer 6 doigts sur une main ou une voix urgente qui réclame un code SMS.',
    relatedLab: 'Vrai ou Truqué ?',
    relatedLabId: 'fakevsreal',
  },
  {
    id: 'term-hash',
    term: 'Empreinte SHA-256 (Hachage)',
    category: 'Code',
    analogyTitle: 'L’empreinte digitale unique d’un fichier',
    simpleDefinition:
      'Un calcul mathématique qui transforme n’importe quel texte ou jeu en code unique. Changer une seule lettre change toute l’empreinte !',
    realExample: 'Vérifier qu’un fichier téléchargé n’a pas été modifié en secret.',
    relatedLab: 'Empreinte SHA-256',
    relatedLabId: 'sha256',
  },
  {
    id: 'term-stego',
    term: 'Stéganographie',
    category: 'Code',
    analogyTitle: 'L’encre invisible cachée dans un dessin',
    simpleDefinition:
      'L’art de dissimuler un message secret à l’intérieur d’une image normale en modifiant légèrement les pixels invisibles à l’œil nu.',
    realExample: 'Cacher un indice de chasse au trésor dans une image PNG.',
    relatedLab: 'Stéganographie',
    relatedLabId: 'stego',
  },
];

export const DAILY_EXPRESS_CHALLENGES: DailyExpressChallenge[] = [
  {
    id: 'daily-1',
    theme: 'Permissions tablette',
    question:
      'Tu télécharges une lampe torche gratuite sur ta tablette et elle demande l’accès à tes contacts et à ton GPS. Que fais-tu ?',
    options: [
      'J’accepte tout vite pour pouvoir l’utiliser.',
      'Je refuse contacts et GPS, et je garde seulement le flash.',
      'Je donne mon vrai nom pour qu’elle fonctionne mieux.',
    ],
    correctIndex: 1,
    explanation:
      'Bravo ! Une lampe torche n’a besoin que du flash : les autres permissions servent souvent à espionner ou revendre des données.',
    recommendedLabId: 'permissions',
    recommendedLabLabel: 'La Lampe Torche Espionne',
  },
  {
    id: 'daily-2',
    theme: 'QR Code',
    question:
      'Au parc, tu vois un autocollant QR code collé de travers sur un poteau avec écrit « 5 000 Robux gratuits ! ». Quel est le bon réflexe ?',
    options: [
      'Je ne le scanne pas : un QR code peut cacher un site piège.',
      'Je le scanne pour voir si ça marche vraiment.',
      'Je l’envoie en photo à tous mes copains.',
    ],
    correctIndex: 0,
    explanation:
      'Exact ! Un QR code inconnu avec une promesse trop belle est presque toujours un piège (« Quishing »).',
    recommendedLabId: 'qrcode',
    recommendedLabLabel: 'Chasse aux QR Codes',
  },
  {
    id: 'daily-3',
    theme: 'Wi-Fi public',
    question:
      'Dans une gare, quel réseau Wi-Fi est le plus sûr pour ouvrir ton jeu préféré ?',
    options: [
      'Free_Robux_WiFi (ouvert, sans cadenas)',
      'Gare_Gratuit_SansMdp (ouvert)',
      'Le partage 4G protégé par mot de passe d’un parent (cadenas fermé)',
    ],
    correctIndex: 2,
    explanation:
      'Bien vu ! Un réseau protégé par mot de passe (WPA2/WPA3) empêche les voisins indiscrets d’écouter ta tablette.',
    recommendedLabId: 'wifi',
    recommendedLabLabel: 'Le Café Piégé (Wi-Fi)',
  },
  {
    id: 'daily-4',
    theme: 'Esprit critique',
    question:
      'Un message vocal sur un chat ressemble à la voix de ton ami et te réclame un code SMS reçu sur le téléphone de tes parents. Que fais-tu ?',
    options: [
      'Je lui donne le code pour lui rendre service.',
      'Je ne donne jamais un code SMS et je préviens un parent.',
      'Je lui donne seulement les 3 premiers chiffres.',
    ],
    correctIndex: 1,
    explanation:
      'Super réflexe ! Une IA peut imiter une voix courte, et un code SMS est une clé personnelle qu’on ne partage jamais.',
    recommendedLabId: 'fakevsreal',
    recommendedLabLabel: 'Vrai ou Truqué ?',
  },
  {
    id: 'daily-5',
    theme: 'Mots de passe',
    question:
      'Lequel de ces mots de passe est à la fois le plus solide contre les robots et facile à retenir ?',
    options: [
      'leo2017',
      '12345678',
      '4-Tortues-Vertes-Dansent!',
    ],
    correctIndex: 2,
    explanation:
      'Gagné ! Une phrase longue et rigolote de 4 mots + chiffre + symbole est quasi impossible à deviner pour un robot.',
    recommendedLabId: 'password',
    recommendedLabLabel: 'Coffre à mots de passe',
  },
  {
    id: 'daily-6',
    theme: 'Faux sites (URL)',
    question:
      'Regarde bien ces 3 adresses web. Laquelle est le vrai site officiel de Scratch ?',
    options: [
      'https://scratch.mit.edu/projects',
      'https://scratch-cadeau.mit.bonus.xyz',
      'http://scr4tch.mit.edu.login.top',
    ],
    correctIndex: 0,
    explanation:
      'Bien observé ! Le vrai nom du site se lit toujours juste avant le premier « / » : ici scratch.mit.edu en HTTPS.',
    recommendedLabId: 'url',
    recommendedLabLabel: 'Inspecteur d’URL',
  },
  {
    id: 'daily-7',
    theme: 'Photos & vie privée',
    question:
      'Pourquoi faut-il faire attention avant de poster une photo prise devant sa maison ou son école ?',
    options: [
      'Parce que la photo prend trop de place sur l’écran.',
      'Parce qu’elle montre ta rue et peut contenir tes coordonnées GPS (EXIF).',
      'Parce que les appareils photo n’aiment pas le soleil.',
    ],
    correctIndex: 1,
    explanation:
      'Parfait ! Une photo montre des indices visibles (nom de l’école, panneau de rue) ET des infos cachées appelées EXIF.',
    recommendedLabId: 'photo',
    recommendedLabLabel: 'Photo & EXIF',
  },
  {
    id: 'daily-8',
    theme: 'Double authentification',
    question:
      'À quoi sert le code temporaire à 6 chiffres (2FA) qui change toutes les 30 secondes ?',
    options: [
      'À bloquer un intrus même s’il a volé ton mot de passe.',
      'À accélérer la connexion Wi-Fi de la maison.',
      'À remplacer complètement le mot de passe.',
    ],
    correctIndex: 0,
    explanation:
      'Exactement ! C’est comme une deuxième serrure dont le code change sans arrêt : sans le téléphone du parent, le pirate reste dehors.',
    recommendedLabId: 'twofactor',
    recommendedLabLabel: 'Double Authentification (2FA)',
  },
];

export const UNPLUGGED_CARDS: UnpluggedCard[] = [
  {
    id: 'card-1',
    title: 'Le jeu de la phrase secrète à table',
    duration: '5 min',
    players: 'Toute la famille',
    prompt:
      'Chacun invente à voix haute la phrase secrète la plus drôle possible avec 1 chiffre + 3 mots qui n’ont rien à voir (ex. « 8-Bananes-Volantes-Ronflent! »). Laquelle est la plus facile à retenir ?',
    parentTip:
      'Montre qu’un mot de passe solide n’a pas besoin d’être une suite illisible comme X9#kP2.',
  },
  {
    id: 'card-2',
    title: 'Le robot qui obéit au pied de la lettre',
    duration: '10 min',
    players: 'Parent + enfant',
    prompt:
      'Le parent joue le robot devant une tartine de confiture. L’enfant doit dicter chaque étape exacte (« ouvre le pot », « prends le couteau »). Si une étape manque, le robot fait une bêtise rigolote !',
    parentTip:
      'Fait comprendre sans écran ce qu’est un algorithme et comment naissent les bugs informatiques.',
  },
  {
    id: 'card-3',
    title: 'L’enveloppe ouverte ou fermée',
    duration: '5 min',
    players: '3 joueurs (ou 2 + peluche)',
    prompt:
      'Écris un mot sur un papier plié (HTTP) puis un autre mot codé avec +1 lettre (HTTPS). Fais passer le papier par un « facteur curieux » entre vous deux : quel message reste secret ?',
    parentTip:
      'Illustre concrètement pourquoi le cadenas HTTPS protège sur le Wi-Fi d’un hôtel ou d’un train.',
  },
  {
    id: 'card-4',
    title: 'Le détective des 3 signaux d’alerte',
    duration: '5 min',
    players: 'Parent + enfant',
    prompt:
      'Invente un faux message oral (« Vite, un dragon légendaire gratuit si tu me donnes ton code avant 10 secondes ! »). L’enfant doit lever la main dès qu’il entend un piège : urgence, cadeau trop beau ou demande de secret.',
    parentTip:
      'Ancre le réflexe de pause sans peur : on ne se fait jamais gronder quand on demande l’avis d’un parent.',
  },
];

export interface HomeSecurityItem {
  id: string;
  title: string;
  area: string;
  detail: string;
}

export interface ShortSessionPreset {
  id: string;
  theme: 'decouverte' | 'logique' | 'code';
  themeLabel: string;
  title: string;
  labId:
    | 'password'
    | 'phishing'
    | 'cipher'
    | 'firewall'
    | 'ctf'
    | 'https'
    | 'terminal'
    | 'photo'
    | 'bugbounty'
    | 'permissions'
    | 'wifi'
    | 'qrcode'
    | 'fakevsreal';
  labLabel: string;
  platformActivity: string;
  unpluggedQuestion: string;
}

export const HOME_SECURITY_CHECKLIST: HomeSecurityItem[] = [
  {
    id: 'home-roblox-pin',
    area: 'Roblox',
    title: 'Activer le contrôle parental Roblox (PIN + chat restreint)',
    detail:
      'Définir un code PIN parent, filtrer les expériences par âge (9+) et désactiver ou limiter le chat aux seuls amis connus dans la vraie vie.',
  },
  {
    id: 'home-child-account',
    area: 'Ordinateur',
    title: 'Créer une session enfant sans droits administrateur',
    detail:
      'Sur Windows, Mac ou tablette, une session standard empêche l’installation accidentelle d’un fichier .exe ou d’un faux mod de jeu.',
  },
  {
    id: 'home-2fa',
    area: 'Comptes',
    title: 'Activer la double authentification (2FA) sur les comptes de jeu',
    detail:
      'Relier la validation (code par application ou e-mail) au téléphone du parent pour bloquer tout vol de compte.',
  },
  {
    id: 'home-pseudo',
    area: 'Vie privée',
    title: 'Choisir un pseudo anonyme commun',
    detail:
      'Vérifier ensemble que ses pseudos (Scratch, CodeCombat, Roblox) ne contiennent ni son vrai prénom, ni son année de naissance, ni sa ville.',
  },
  {
    id: 'home-bookmarks',
    area: 'Navigateur',
    title: 'Mettre ses plateformes éducatives dans la barre de favoris',
    detail:
      'Accéder à Interland, Scratch, Code.org et CodeCombat via un favori direct évite de cliquer sur des résultats publicitaires ou de faux sites.',
  },
  {
    id: 'home-updates',
    area: 'Appareil',
    title: 'Vérifier les mises à jour automatiques',
    detail:
      'Expliquer à son fils que les mises à jour de l’ordinateur et du navigateur réparent justement les failles trouvées par les chercheurs.',
  },
];

export const SHORT_SESSIONS: ShortSessionPreset[] = [
  {
    id: 'sess-1',
    theme: 'decouverte',
    themeLabel: 'Découverte 9 ans',
    title: 'Mission Bouclier du mercredi',
    labId: 'phishing',
    labLabel: 'Détective Anti-Phishing (5 min)',
    platformActivity:
      'Jouer 10 minutes à l’île « La Rivière de la Réalité » sur Interland – Google.',
    unpluggedQuestion:
      'À voix haute : cite 2 indices qui montrent qu’un message promettant des Robux gratuits est un piège.',
  },
  {
    id: 'sess-2',
    theme: 'decouverte',
    themeLabel: 'Découverte 9 ans',
    title: 'Mission Vie Privée & Photos',
    labId: 'photo',
    labLabel: 'Secrets cachés dans une photo EXIF (5 min)',
    platformActivity:
      'Faire une partie rapide de CyberSprinters (NCSC) à deux devant le clavier.',
    unpluggedQuestion:
      'Avant d’envoyer une photo à un copain de jeu, quelles infos doit-on vérifier qu’on ne montre pas ?',
  },
  {
    id: 'sess-3',
    theme: 'logique',
    themeLabel: 'Logique & Scratch',
    title: 'Mission Gardien du Pare-feu',
    labId: 'firewall',
    labLabel: 'Pare-feu en blocs logiques (6 min)',
    platformActivity:
      'Commencer la fiche projet « Coffre-fort à 3 essais » sur Scratch (10 min).',
    unpluggedQuestion:
      'Pourquoi un ordinateur qui fait un bug n’est-il pas « bête », mais simplement trop obéissant ?',
  },
  {
    id: 'sess-4',
    theme: 'logique',
    themeLabel: 'Logique & Scratch',
    title: 'Mission Chasse au Drapeau',
    labId: 'ctf',
    labLabel: 'Mini CTF Junior HTML & Binaire (7 min)',
    platformActivity:
      'Faire 3 niveaux d’une activité « Heure de Code » sur Code.org (10 min).',
    unpluggedQuestion:
      'Essaie de calculer de tête ce que vaut le code binaire 0 1 0 1 (indice : 4 + 1).',
  },
  {
    id: 'sess-5',
    theme: 'code',
    themeLabel: 'CodeCombat & Roblox',
    title: 'Mission Bug Bounty & Anti-triche',
    labId: 'bugbounty',
    labLabel: 'Trouve la faille du jeu (6 min)',
    platformActivity:
      'Faire 2 niveaux en Python sur CodeCombat ou tester un script serveur dans Roblox Studio (10 min).',
    unpluggedQuestion:
      'Pourquoi c’est le serveur (l’arbitre) et jamais l’ordinateur du joueur qui doit compter les pièces d’or ?',
  },
  {
    id: 'sess-6',
    theme: 'code',
    themeLabel: 'CodeCombat & Roblox',
    title: 'Mission Premier Terminal Linux',
    labId: 'terminal',
    labLabel: 'Le Mini-Terminal du cyber-détective (6 min)',
    platformActivity:
      'Écrire ensemble le mini-testeur de mot de passe en Python (fiche Atelier) ou avancer sur CodeCombat (10 min).',
    unpluggedQuestion:
      'À quoi servent les 3 commandes Linux ls, cd et cat que tu viens d’essayer ?',
  },
  {
    id: 'sess-7',
    theme: 'decouverte',
    themeLabel: 'Découverte 9 ans',
    title: 'Mission Tablette & Wi-Fi malin',
    labId: 'permissions',
    labLabel: 'La Lampe Torche Espionne — Permissions (5 min)',
    platformActivity:
      'Vérifier ensemble 2 applis installées sur la tablette familiale (micro, GPS, notifications) puis tester CyberSprinters.',
    unpluggedQuestion:
      'Pourquoi une appli de coloriage ou une lampe torche n’a-t-elle pas besoin d’accéder aux contacts ?',
  },
  {
    id: 'sess-8',
    theme: 'decouverte',
    themeLabel: 'Découverte 9 ans',
    title: 'Mission QR Code & Chasse au trésor',
    labId: 'qrcode',
    labLabel: 'Chasse aux QR Codes & Générateur réel (7 min)',
    platformActivity:
      'Fabriquer 2 vrais QR codes secrets dans le labo, les scanner avec le téléphone d’un parent et cacher un mini-indice dans le salon !',
    unpluggedQuestion:
      'Quel détail dois-tu toujours vérifier sur l’écran avant d’ouvrir le lien d’un QR code ?',
  },
];

