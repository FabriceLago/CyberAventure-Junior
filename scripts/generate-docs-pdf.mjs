import fs from 'node:fs';
import path from 'node:path';

// Encode Unicode French text into PDF WinAnsiEncoding hex string <...>
const WIN_ANSI_EXTRA = new Map([
  [0x20ac, 0x80], // €
  [0x201a, 0x82], // ‚
  [0x0192, 0x83], // ƒ
  [0x201e, 0x84], // „
  [0x2026, 0x85], // …
  [0x2020, 0x86], // †
  [0x2021, 0x87], // ‡
  [0x02c6, 0x88], // ˆ
  [0x2030, 0x89], // ‰
  [0x0160, 0x8a], // Š
  [0x2039, 0x8b], // ‹
  [0x0152, 0x8c], // Œ
  [0x017d, 0x8e], // Ž
  [0x2018, 0x91], // ‘
  [0x2019, 0x92], // ’
  [0x201c, 0x93], // “
  [0x201d, 0x94], // ”
  [0x2022, 0x95], // •
  [0x2013, 0x96], // –
  [0x2014, 0x97], // —
  [0x02dc, 0x98], // ˜
  [0x2122, 0x99], // ™
  [0x0161, 0x9a], // š
  [0x203a, 0x9b], // ›
  [0x0153, 0x9c], // œ
  [0x017e, 0x9e], // ž
  [0x0178, 0x9f], // Ÿ
]);

function encodePdfHex(text) {
  const normalized = text
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/↑/g, '^')
    .replace(/↓/g, 'v')
    .replace(/✓/g, 'OK')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=');

  let hex = '<';
  for (const ch of normalized) {
    const cp = ch.codePointAt(0) ?? 0x3f;
    let byte = 0x3f;
    if (cp >= 0x20 && cp <= 0xff) {
      byte = cp;
    } else if (WIN_ANSI_EXTRA.has(cp)) {
      byte = WIN_ANSI_EXTRA.get(cp);
    }
    hex += byte.toString(16).padStart(2, '0').toUpperCase();
  }
  hex += '>';
  return hex;
}

class SimplePdfDoc {
  constructor(title, subtitle, docCode) {
    this.title = title;
    this.subtitle = subtitle;
    this.docCode = docCode;
    this.pageW = 595.28; // A4 pt
    this.pageH = 841.89;
    this.marginX = 48;
    this.contentW = this.pageW - this.marginX * 2;
    this.pages = [];
    this.curOps = [];
    this.y = this.pageH - 52;
    this.startPage(true);
  }

  startPage(isFirst = false) {
    if (this.curOps.length > 0) {
      this.pages.push(this.curOps);
    }
    this.curOps = [];

    // Subtle top accent bar
    this.curOps.push('0.086 0.502 0.380 rg'); // #168061
    this.curOps.push(`0 ${this.pageH - 6} ${this.pageW} 6 re f`);

    if (isFirst) {
      // Clean soft-green header banner
      this.curOps.push('0.945 0.969 0.957 rg'); // #F1F7F4
      this.curOps.push(`${this.marginX} ${this.pageH - 134} ${this.contentW} 102 re f`);
      this.curOps.push('0.84 0.91 0.87 RG 0.8 w');
      this.curOps.push(`${this.marginX} ${this.pageH - 134} ${this.contentW} 102 re S`);

      this.drawText(this.docCode, this.marginX + 18, this.pageH - 54, 9.5, 'F2', [0.086, 0.502, 0.38]);
      this.drawText(this.title, this.marginX + 18, this.pageH - 78, 18, 'F2', [0.075, 0.149, 0.125]);
      this.drawText(this.subtitle, this.marginX + 18, this.pageH - 99, 10, 'F1', [0.353, 0.431, 0.4]);
      this.drawText(
        'CyberAventure Junior · Version 2.0 · Décembre 2026 · Document de référence',
        this.marginX + 18,
        this.pageH - 118,
        8.5,
        'F1',
        [0.353, 0.431, 0.4]
      );
      this.y = this.pageH - 156;
    } else {
      this.drawText(
        `${this.docCode} — ${this.title}`,
        this.marginX,
        this.pageH - 30,
        8.5,
        'F1',
        [0.42, 0.51, 0.47]
      );
      this.curOps.push('0.88 0.92 0.90 RG 0.6 w');
      this.curOps.push(`${this.marginX} ${this.pageH - 38} m ${this.pageW - this.marginX} ${this.pageH - 38} l S`);
      this.y = this.pageH - 58;
    }
  }

  ensureSpace(neededPt) {
    if (this.y - neededPt < 56) {
      this.startPage(false);
    }
  }

  drawText(text, x, y, size, font = 'F1', rgb = [0.075, 0.149, 0.125]) {
    this.curOps.push(`${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg`);
    this.curOps.push(`BT /${font} ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td ${encodePdfHex(text)} Tj ET`);
  }

  wrapLines(text, fontSize, maxWidthPt, isMono = false) {
    const avgCharW = fontSize * (isMono ? 0.6 : 0.51);
    const maxChars = Math.max(18, Math.floor(maxWidthPt / avgCharW));
    const words = text.split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  section(title) {
    this.ensureSpace(44);
    this.y -= 8;
    this.drawText(title, this.marginX, this.y, 12.5, 'F2', [0.086, 0.502, 0.38]);
    this.y -= 6;
    this.curOps.push('0.85 0.91 0.88 RG 0.7 w');
    this.curOps.push(`${this.marginX} ${this.y} m ${this.pageW - this.marginX} ${this.y} l S`);
    this.y -= 14;
  }

  subHeading(title) {
    this.ensureSpace(26);
    this.y -= 3;
    this.drawText(title, this.marginX, this.y, 10.5, 'F2', [0.075, 0.149, 0.125]);
    this.y -= 14;
  }

  paragraph(text) {
    const lines = this.wrapLines(text, 9.5, this.contentW);
    this.ensureSpace(lines.length * 13.5 + 8);
    for (const line of lines) {
      this.drawText(line, this.marginX, this.y, 9.5, 'F1', [0.165, 0.243, 0.212]);
      this.y -= 13.5;
    }
    this.y -= 4;
  }

  bullet(lead, body) {
    const full = lead ? `${lead} : ${body}` : body;
    const lines = this.wrapLines(full, 9.3, this.contentW - 14);
    this.ensureSpace(lines.length * 13 + 5);
    // Bullet dot
    this.curOps.push('0.086 0.502 0.380 rg');
    this.curOps.push(`${this.marginX + 3} ${this.y + 2} 3 3 re f`);
    lines.forEach((line, idx) => {
      this.drawText(line, this.marginX + 12, this.y, 9.3, idx === 0 && !body ? 'F2' : 'F1', [0.165, 0.243, 0.212]);
      this.y -= 13;
    });
    this.y -= 2.5;
  }

  table(headers, rows, colWidths) {
    const headerH = 20;
    this.ensureSpace(headerH + 28);

    // Header bar
    this.curOps.push('0.075 0.149 0.125 rg');
    this.curOps.push(`${this.marginX} ${this.y - headerH + 6} ${this.contentW} ${headerH} re f`);
    let cx = this.marginX + 6;
    headers.forEach((h, i) => {
      this.drawText(h, cx, this.y - 8, 8.5, 'F2', [1, 1, 1]);
      cx += colWidths[i];
    });
    this.y -= headerH + 2;

    rows.forEach((row, rIdx) => {
      const wrappedCols = row.map((cell, cIdx) =>
        this.wrapLines(cell, 8.3, colWidths[cIdx] - 10, cIdx === 0 && cell.length < 16)
      );
      const maxLines = Math.max(1, ...wrappedCols.map((l) => l.length));
      const rowH = maxLines * 11 + 8;

      if (this.y - rowH < 56) {
        this.startPage(false);
        this.curOps.push('0.075 0.149 0.125 rg');
        this.curOps.push(`${this.marginX} ${this.y - headerH + 6} ${this.contentW} ${headerH} re f`);
        let hx = this.marginX + 6;
        headers.forEach((h, i) => {
          this.drawText(h, hx, this.y - 8, 8.5, 'F2', [1, 1, 1]);
          hx += colWidths[i];
        });
        this.y -= headerH + 2;
      }

      if (rIdx % 2 === 0) {
        this.curOps.push('0.965 0.980 0.973 rg');
        this.curOps.push(`${this.marginX} ${this.y - rowH + 6} ${this.contentW} ${rowH} re f`);
      }
      this.curOps.push('0.88 0.92 0.90 RG 0.4 w');
      this.curOps.push(
        `${this.marginX} ${this.y - rowH + 6} m ${this.pageW - this.marginX} ${this.y - rowH + 6} l S`
      );

      let rx = this.marginX + 6;
      wrappedCols.forEach((lines, cIdx) => {
        lines.forEach((ln, lIdx) => {
          const font = cIdx === 0 ? 'F2' : 'F1';
          const color =
            ln === 'OK' || ln.startsWith('Validé')
              ? [0.086, 0.502, 0.38]
              : [0.165, 0.243, 0.212];
          this.drawText(ln, rx, this.y - 6 - lIdx * 11, 8.3, font, color);
        });
        rx += colWidths[cIdx];
      });

      this.y -= rowH;
    });
    this.y -= 10;
  }

  buildBuffer() {
    if (this.curOps.length > 0) {
      this.pages.push(this.curOps);
      this.curOps = [];
    }

    const totalPages = this.pages.length;
    // Add footers on every page
    this.pages.forEach((ops, idx) => {
      const footerY = 30;
      ops.push('0.88 0.92 0.90 RG 0.5 w');
      ops.push(`${this.marginX} ${footerY + 12} m ${this.pageW - this.marginX} ${footerY + 12} l S`);
      ops.push('0.42 0.51 0.47 rg');
      ops.push(
        `BT /F1 8 Tf ${this.marginX} ${footerY} Td ${encodePdfHex('CyberAventure Junior · Documentation officielle')} Tj ET`
      );
      ops.push(
        `BT /F1 8 Tf ${this.pageW - this.marginX - 48} ${footerY} Td ${encodePdfHex(`Page ${idx + 1} / ${totalPages}`)} Tj ET`
      );
    });

    // Assemble PDF objects
    const objects = [];
    const addObj = (body) => {
      objects.push(body);
      return objects.length;
    };

    const catalogId = addObj(''); // 1
    const pagesId = addObj(''); // 2
    const f1Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const f3Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');

    const pageIds = [];
    for (const ops of this.pages) {
      const streamData = ops.join('\n');
      const contentId = addObj(
        `<< /Length ${Buffer.byteLength(streamData, 'latin1')} >>\nstream\n${streamData}\nendstream`
      );
      const pageId = addObj(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${this.pageW.toFixed(2)} ${this.pageH.toFixed(2)}] /Resources << /Font << /F1 ${f1Id} 0 R /F2 ${f2Id} 0 R /F3 ${f3Id} 0 R >> >> /Contents ${contentId} 0 R >>`
      );
      pageIds.push(pageId);
    }

    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets = [0];
    objects.forEach((body, idx) => {
      offsets.push(Buffer.byteLength(out, 'latin1'));
      out += `${idx + 1} 0 obj\n${body}\nendobj\n`;
    });

    const xrefPos = Buffer.byteLength(out, 'latin1');
    out += `xref\n0 ${objects.length + 1}\n`;
    out += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i += 1) {
      out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

    return Buffer.from(out, 'latin1');
  }
}

/* ============================================================================
   DOCUMENT 1 : PRD (Product Requirements Document)
   ============================================================================ */
function buildPrdPdf() {
  const doc = new SimplePdfDoc(
    'Document d’Exigences Produit (PRD)',
    'Plateforme éducative familiale de cybersécurité, logique et code dès 9 ans',
    'PRD · PRODUCT REQUIREMENTS DOCUMENT'
  );

  doc.section('1. Vision produit et problème adressé');
  doc.paragraph(
    'CyberAventure Junior a pour mission d’initier un enfant dès 9 ans à la cybersécurité, à la logique informatique et au code de manière progressive, éthique et ludique, en binôme avec son parent. Contrairement aux plateformes destinées aux adultes (souvent en anglais et trop techniques), l’application propose un environnement francophone apaisé, sans publicité, utilisable hors-ligne et sans compte obligatoire.'
  );

  doc.section('2. Public cible et personas');
  doc.bullet('Enfant explorateur (9 à 12 ans)', 'Apprend par l’expérimentation directe, les jeux courts (10 à 15 min), les badges et les ceintures sans jamais craindre l’erreur.');
  doc.bullet('Parent accompagnateur', 'Dispose d’un cadre clé en main (séances guidées, charte éthique, checklist maison, verrou PIN) sans prérequis techniques.');
  doc.bullet('Fratrie (jusqu’à 4 profils)', 'Chaque enfant possède son propre carnet de bord, ses défis, ses créations et ses scores de duel sur le même appareil.');

  doc.section('3. Périmètre fonctionnel complet');
  doc.subHeading('3.1 Tableau de bord et confort d’utilisation');
  doc.bullet('Progression unifiée', 'Score global calculé sur les 23 mini-défis, 12 jalons du parcours, 5 règles de charte, 6 réglages maison et 5 Ceintures Cyber.');
  doc.bullet('Accessibilité et personnalisation', 'Mode Confort de lecture Aa+ (police agrandie et espacement renforcé), carillons doux activables, 12 badges de spécialité et sélecteur multi-profils.');

  doc.subHeading('3.2 Parcours progressif en 4 îles (12 jalons)');
  doc.table(
    ['Étape', 'Thématique', 'Compétences clés visées'],
    [
      ['Île 1', 'Réflexes Cyber (9 ans)', 'Mots de passe solides, pseudo anonyme, détection du phishing'],
      ['Île 2', 'Logique & Blocs (9-10 ans)', 'Conditions SI/ALORS, boucles, pare-feu en blocs, débogage'],
      ['Île 3', 'Code par le jeu (10-11 ans)', 'Premières commandes Python, logique Client vs Serveur, créations'],
      ['Île 4', 'Passerelle CTF (11-12+ ans)', 'Charte éthique validée, défis combinés, diplôme imprimable'],
    ],
    [62, 165, 272]
  );

  doc.subHeading('3.3 Les 9 plateformes intégrées en mode interactif réel');
  doc.paragraph(
    'Toutes les plateformes recommandées sont jouables directement dans CyberAventure Junior (sans quitter l’application ni créer de compte externe), tout en conservant le lien vers le site officiel :'
  );
  doc.table(
    ['Plateforme', 'Catégorie', 'Expérience interactive intégrée'],
    [
      ['Interland', 'Réflexes', 'Archipel animé, jauge d’entropie réelle en bits, tri vie privée et bienveillance'],
      ['CyberSprinters', 'Réflexes', 'Jeu arcade Canvas 60fps sur 3 voies avec obstacles, boucliers et portails quiz'],
      ['Scratch', 'Logique', 'Studio de blocs colorés avec exécution animée pas à pas et scène 2D robot/coffre'],
      ['Code.org', 'Logique', 'Labyrinthe animé 4 niveaux, gemmes, boucles Répéter et score optimal de blocs'],
      ['CodeCombat', 'Code', 'Donjon Python 3 niveaux avec vrai interpréteur (boucles for i in range, combat)'],
      ['Roblox Studio', 'Code', 'Mini-Obby physique 2D jouable + script Lua LocalScript vs ServerScript live'],
      ['Passe Ton Hack', 'Passerelle', 'Décodeur radio César temps réel, mini-DevTools HTML et photo OSINT cliquable'],
      ['picoCTF', 'Passerelle', 'Système de fichiers Linux virtuel (cd, ls -la, grep, base64 -d) sur 4 défis'],
      ['TryHackMe', 'Passerelle', 'Simulateur réseau animé : requêtes DNS, HTTP brut 200/403/404, sniffer TLS'],
    ],
    [102, 72, 325]
  );

  doc.subHeading('3.4 Mini-Labo (23 défis), Atelier, Duel et Kit Papier A4');
  doc.bullet('23 Mini-défis jouables', 'Mots de passe, phishing, URL, 2FA, EXIF photo, César, HTTPS, SHA-256, stéganographie, pare-feu, CTF, terminal, bug bounty, permissions, Wi-Fi public, QR codes, vrai vs faux, histoire interactive, avatar, sauvegarde 3-2-1, cookies, binaire et modération.');
  doc.bullet('Atelier & Duel', 'Séances guidées de 15 min avec historique, 8 défis du jour, Duel Parent-Enfant (7 questions + statistiques), 5 Ceintures Cyber (Blanche à Noire), 4 projets guidés, Journal des créations et Lexique illustré (16 mots).');
  doc.bullet('Kit Papier A4 & Diplôme', 'Planche imprimable A4 (Roue de César à découper, 8 cartes-énigmes, mini-passeport tamponnable) et Certificat de Cyber-Explorateur personnalisé.');
  doc.bullet('Espace Parent & Sauvegarde', 'Charte éthique (5 règles), Checklist maison (6 points), verrouillage par code PIN, export/import JSON validé et synchronisation serveur optionnelle.');

  doc.section('4. Exigences non-fonctionnelles');
  doc.bullet('Disponibilité hors-ligne (PWA)', 'Application installable sur tablette/desktop via Workbox ; les 23 défis et 9 plateformes fonctionnent sans Wi-Fi.');
  doc.bullet('Accessibilité & Design', 'Contraste WCAG AA, palette douce vert sauge (#F3F7F5 / #168061), cibles tactiles confortables, navigation clavier et mode Aa+.');
  doc.bullet('Vie privée by design', 'Aucune collecte de données personnelles d’enfant, aucun traqueur publicitaire, stockage local prioritaire.');

  doc.section('5. Indicateurs de succès (KPIs) et Roadmap V2');
  doc.bullet('Engagement semaine 1', 'Au moins 3 mini-défis et 2 plateformes intégrées validés sur des séances courtes de 15 minutes.');
  doc.bullet('Co-apprentissage famille', 'Charte éthique validée (5/5), au moins 1 duel parent-enfant joué et kit papier ou diplôme imprimé.');
  doc.bullet('Perspectives V2', 'Base cloud persistante (PostgreSQL/Firebase) sur Vercel, éditeur de niveaux partageables par code et synthèse vocale optionnelle pour jeunes lecteurs.');

  return doc.buildBuffer();
}

/* ============================================================================
   DOCUMENT 2 : PRT (Spécifications Techniques & Plan de Recette Technique)
   ============================================================================ */
function buildPrtPdf() {
  const doc = new SimplePdfDoc(
    'Spécifications & Plan de Recette Technique (PRT)',
    'Architecture logicielle, durcissement sécurité, déploiement et matrice de validation',
    'PRT · PLAN DE RECETTE & SPÉCIFICATIONS TECHNIQUES'
  );

  doc.section('1. Architecture technique et stack');
  doc.table(
    ['Couche', 'Technologies', 'Rôle et contraintes clés'],
    [
      ['Frontend SPA', 'React 19, TypeScript, Tailwind CSS v4, Lucide', 'Interface modulaire, 23 labs, 9 plateformes temps réel (Canvas 60fps / SVG)'],
      ['Build & PWA', 'Vite 8, vite-plugin-pwa (Workbox)', 'Build statique dans dist/, précaching hors-ligne, manifeste installable'],
      ['Backend API', 'Express 4, Node.js 22.x, node:sqlite', 'Auth parent, validation schémas, synchro progression, audit sécurité'],
      ['Déploiement', 'server.ts (Node/Cloud Run) & api/index.ts (Vercel)', 'Double compatibilité : serveur persistant port 3000 + Vercel Serverless'],
    ],
    [90, 175, 234]
  );

  doc.section('2. Modèle de données SQLite et routes API');
  doc.paragraph(
    'La base relationnelle SQLite utilise exclusivement des requêtes préparées paramétrées et les clés étrangères en cascade (PRAGMA foreign_keys = ON). En environnement Vercel Serverless (système de fichiers en lecture seule), le stockage bascule automatiquement vers /tmp avec repli en mémoire.'
  );
  doc.table(
    ['Table / Route', 'Type', 'Description et protection appliquée'],
    [
      ['users', 'SQLite', 'id, email (UNIQUE), password_hash (scrypt), role (parent|admin), display_name'],
      ['sessions', 'SQLite', 'token_hash (SHA-256), user_id, csrf_token, expires_at (24h)'],
      ['password_resets', 'SQLite', 'token_hash (SHA-256), user_id, expires_at (TTL 15 min), used (usage unique)'],
      ['progress_records', 'SQLite', 'user_id (PK), payload_json validé par listes blanches serveur, updated_at'],
      ['audit_logs', 'SQLite', 'Journal des événements suspects (IP, chemin, sévérité info/warn/high)'],
      ['POST /api/auth/*', 'API', 'setup-admin (verrouillé), register, login, logout, request-reset, reset-password'],
      ['GET/PUT /api/progress', 'API', 'Authentification requise + CSRF + validation stricte (23 labs, 9 plateformes)'],
      ['GET /api/admin/audit-logs', 'API', 'Verrouillé rôle admin uniquement (401 anonyme, 403 parent standard)'],
    ],
    [135, 60, 304]
  );

  doc.section('3. Contrôles de sécurité (Hardening)');
  doc.bullet('Authentification & Mots de passe', 'Hachage scrypt avec sel aléatoire 16 octets, vérification timing-safe (crypto.timingSafeEqual), politique forte (>= 10 car., majuscule, minuscule, chiffre).');
  doc.bullet('Sessions & Protection CSRF', 'Cookies HttpOnly, Secure, SameSite=None, Partitioned ; en-tête X-Requested-With obligatoire + jeton X-CSRF-Token par session vérifié sur toute mutation.');
  doc.bullet('En-têtes, HTTPS & CORS', 'Redirection HTTPS 301 en production, HSTS preload, CSP stricte, X-Content-Type-Options: nosniff, Permissions-Policy, CORS sans wildcard avec support automatique VERCEL_URL.');
  doc.bullet('Limitation & Anti-exposition', 'Rate limiting à fenêtre glissante (15 req/15 min auth, 120 req/min API), limite JSON 100 Ko, blocage 403 des fichiers sensibles (.env, .git, .db, server.ts).');

  doc.section('4. Matrice de Recette Technique (Tests d’acceptation)');
  doc.table(
    ['ID', 'Scénario testé', 'Résultat attendu', 'Statut'],
    [
      ['RT-01', 'Compilation Vite + PWA (npm run build)', 'Bundle dist/ + sw.js générés sans erreur', 'Validé'],
      ['RT-02', 'Vérification TypeScript (tsc --noEmit)', '0 erreur de typage client & serveur', 'Validé'],
      ['RT-03', 'Résolution npm install (Vercel)', '0 conflit ERESOLVE (Node 22.x, sans esbuild 0.25)', 'Validé'],
      ['RT-04', 'Export Git/Vercel dossier src/content/', 'Aucun fichier source ignoré par .gitignore (/data/)', 'Validé'],
      ['RT-05', 'Exécution Serverless VERCEL=1 api/index.ts', 'Handler Express exporté, DB /tmp sans EROFS', 'Validé'],
      ['RT-06', 'Chargement page d’accueil (GET /)', 'HTTP 200 + en-têtes CSP, HSTS, nosniff', 'Validé'],
      ['RT-07', 'Statut auth anonyme (GET /api/auth/status)', 'HTTP 200, authenticated: false, aucun secret', 'Validé'],
      ['RT-08', 'Accès admin sans session (/api/admin/audit-logs)', 'HTTP 401 + journalisation UNAUTHENTICATED_ADMIN', 'Validé'],
      ['RT-09', 'Accès progression sans session (/api/progress)', 'HTTP 401 Authentification requise', 'Validé'],
      ['RT-10', 'Sonde fichier sensible (GET /.env, /server.ts)', 'HTTP 403 Accès interdit + log haute sévérité', 'Validé'],
      ['RT-11', 'Plateformes 1-2 (Interland & CyberSprinters)', 'Entropie live + Canvas 60fps 3 voies + auto-testé', 'Validé'],
      ['RT-12', 'Plateformes 3-6 (Scratch, Code.org, Python, Obby)', 'Exécution animée, boucles for, Obby Lua Client/Serv', 'Validé'],
      ['RT-13', 'Plateformes 7-9 (PTH, picoCTF, TryHackMe)', 'César live, DevTools, Linux virtuel, sniffer TLS', 'Validé'],
      ['RT-14', '23 Mini-défis + 12 badges + 5 Ceintures', 'Validation persistante localStorage + synchro API', 'Validé'],
      ['RT-15', 'Listes blanches serveur (server/security.ts)', 'IDs alignés (23 labs, 9 plateformes, charter-1..5)', 'Validé'],
      ['RT-16', 'Verrou PIN Parent + Multi-profils (1 à 4)', 'Hachage SHA-256 PIN, isolement des carnets', 'Validé'],
      ['RT-17', 'Import / Export JSON carnet', 'Validation MIME/taille <= 100 Ko + assainissement', 'Validé'],
      ['RT-18', 'Mode Confort Aa+ & Impression A4', 'Agrandi sans débordement, Kit Papier + Diplôme A4', 'Validé'],
    ],
    [42, 185, 222, 50]
  );

  doc.section('5. Prérequis de mise en production (Vercel / Cloud Run)');
  doc.bullet('Version Node.js', 'Configurer Node.js 22.x (déclaré dans package.json -> engines.node) pour le support natif node:sqlite.');
  doc.bullet('Variables d’environnement', 'Définir SESSION_SECRET (>= 32 caractères) et optionnellement ADMIN_PASSCODE / ALLOWED_ORIGINS dans les secrets de la plateforme.');
  doc.bullet('Persistance Serverless', 'Sur Vercel, la base SQLite dans /tmp est éphémère entre redémarrages froids ; la progression locale navigateur reste persistante à 100 % et une base externe (PostgreSQL/Firebase) est recommandée pour des comptes cloud permanents.');

  return doc.buildBuffer();
}

const outDir = path.resolve(process.cwd(), 'public', 'docs');
fs.mkdirSync(outDir, { recursive: true });

const prdBuf = buildPrdPdf();
const prtBuf = buildPrtPdf();

fs.writeFileSync(path.join(outDir, 'CyberAventure-Junior-PRD.pdf'), prdBuf);
fs.writeFileSync(path.join(outDir, 'CyberAventure-Junior-PRT.pdf'), prtBuf);

console.log('Generated PDFs:', {
  prdBytes: prdBuf.length,
  prtBytes: prtBuf.length,
});
