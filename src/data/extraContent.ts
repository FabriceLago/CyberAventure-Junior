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
  },
  {
    id: 'term-https',
    term: 'HTTPS (Chiffrement)',
    category: 'Internet',
    analogyTitle: 'Une lettre enfermée dans un coffre fermé à clé',
    simpleDefinition:
      'Une façon sécurisée d’envoyer des données sur Internet pour que personne sur le Wi-Fi ne puisse les lire en route.',
    realExample: 'Le petit cadenas dans la barre d’adresse quand on se connecte à un site.',
    relatedLab: 'Voyage HTTP/HTTPS',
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
  },
  {
    id: 'term-server',
    term: 'Client et Serveur',
    category: 'Internet',
    analogyTitle: 'Le joueur et l’arbitre du match',
    simpleDefinition:
      'Ton ordinateur est le « client » qui demande une action ; le « serveur » est l’ordinateur central qui vérifie les règles du jeu.',
    realExample: 'Dans Roblox Studio, c’est le serveur qui décide si un joueur a vraiment gagné des points.',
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
  },
  {
    id: 'term-2fa',
    term: 'Double authentification (2FA)',
    category: 'Sécurité',
    analogyTitle: 'Une porte avec une clé ET un digicode',
    simpleDefinition:
      'Une protection qui demande deux preuves différentes pour se connecter : ton mot de passe + un code temporaire sur le téléphone d’un parent.',
    realExample: 'Même si quelqu’un devine le mot de passe, il reste bloqué dehors.',
  },
  {
    id: 'term-whitehat',
    term: 'Hacker éthique (Chapeau blanc)',
    category: 'Sécurité',
    analogyTitle: 'Le serrurier invité pour tester les serrures',
    simpleDefinition:
      'Un expert qui cherche les failles informatiques AVEC autorisation pour aider à les réparer avant les personnes malveillantes.',
    realExample: 'Les chercheurs qui signalent un bug à un jeu vidéo pour le rendre plus sûr.',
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
    | 'bugbounty';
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
];

