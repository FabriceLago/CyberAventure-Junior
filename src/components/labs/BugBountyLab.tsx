import { useState } from 'react';
import { Bug, Check, AlertTriangle, ShieldCheck, HelpCircle, RotateCcw } from 'lucide-react';

interface BugBountyLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

const POTION_PRICE = 5;

const PATCH_OPTIONS = [
  {
    id: 'patch-color',
    label: 'SI le joueur clique sur Acheter ALORS changer la couleur du bouton en vert.',
    correct: false,
    feedback: 'Changer la couleur est joli, mais le tricheur peut toujours taper -5 !',
  },
  {
    id: 'patch-validate',
    label: 'SI quantité < 1 ALORS refuser l’achat sur le serveur.',
    correct: true,
    feedback: 'Exact ! Vérifier que la quantité est supérieure ou égale à 1 ferme définitivement la faille.',
  },
  {
    id: 'patch-message',
    label: 'SI le joueur ouvre la boutique ALORS écrire « Merci de ne pas tricher ».',
    correct: false,
    feedback: 'Un message gentil ne suffit pas en cybersécurité : le programme doit vérifier la règle lui-même.',
  },
];

export function BugBountyLab({ isCompleted, onComplete }: BugBountyLabProps) {
  const [coins, setCoins] = useState(10);
  const [potions, setPotions] = useState(0);
  const [quantity, setQuantity] = useState<string>('1');
  const [bugFound, setBugFound] = useState(isCompleted);
  const [patched, setPatched] = useState(isCompleted);
  const [selectedPatch, setSelectedPatch] = useState<string | null>(
    isCompleted ? 'patch-validate' : null
  );
  const [shopLog, setShopLog] = useState(
    'Bienvenue dans la Boutique du Chevalier ! Une potion coûte 5 pièces d’or.'
  );
  const [showHint, setShowHint] = useState(false);

  const handleBuy = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity);
    if (Number.isNaN(qty) || !Number.isInteger(qty) || qty === 0) {
      setShopLog('Entre un nombre entier différent de 0.');
      return;
    }

    if (patched && qty < 1) {
      setShopLog('Achat bloqué par le correctif serveur : la quantité doit être d’au moins 1 !');
      return;
    }

    const totalCost = qty * POTION_PRICE;
    if (totalCost > coins) {
      setShopLog(`Pas assez de pièces ! Il te faut ${totalCost} pièces (tu en as ${coins}).`);
      return;
    }

    const nextCoins = coins - totalCost;
    setCoins(nextCoins);
    setPotions((prev) => prev + qty);

    if (qty < 0) {
      setBugFound(true);
      setShopLog(
        `Faille trouvée ! En achetant ${qty} potions, le calcul (${qty} × 5 = ${totalCost}) t’a AJOUTÉ ${Math.abs(totalCost)} pièces d’or !`
      );
    } else {
      setShopLog(`Achat normal : +${qty} potion(s) pour ${totalCost} pièces d’or.`);
    }
  };

  const handleChoosePatch = (patchId: string) => {
    setSelectedPatch(patchId);
    const chosen = PATCH_OPTIONS.find((p) => p.id === patchId);
    if (chosen?.correct) {
      setPatched(true);
      setCoins(10);
      setPotions(0);
      setShopLog('Correctif installé ! Essaie maintenant de taper -5 pour vérifier que la faille est fermée.');
      if (!isCompleted) {
        onComplete();
      }
    }
  };

  const handleReset = () => {
    setCoins(10);
    setPotions(0);
    setQuantity('1');
    setBugFound(false);
    setPatched(false);
    setSelectedPatch(null);
    setShowHint(false);
    setShopLog('Boutique réinitialisée avec 10 pièces d’or.');
  };

  const activePatchObj = PATCH_OPTIONS.find((p) => p.id === selectedPatch);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Défi 9 : Trouve la faille du jeu (Mini Bug Bounty)
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Cette mini-boutique contient un vrai bug de logique très célèbre dans les jeux vidéo.
            Trouve comment obtenir plus de 10 pièces d’or sans tricher sur le code, puis répare la
            faille comme un hacker éthique !
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Indice</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </div>

      {showHint && (
        <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          Indice : le jeu calcule <span className="font-mono font-semibold">pièces = pièces - (quantité × 5)</span>.
          Que se passe-t-il si tu essaies d’acheter un nombre négatif comme{' '}
          <span className="font-mono font-semibold">-5</span> ?
        </p>
      )}

      {/* Mini Buggy Game Shop */}
      <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <p className="text-sm font-bold text-slate-900">Boutique du Chevalier</p>
            <p className="text-xs text-slate-500">
              État de sécurité :{' '}
              <strong className={patched ? 'text-emerald-700' : 'text-amber-700'}>
                {patched ? 'Faille réparée' : 'Bug actif'}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
            <span className="font-semibold text-slate-900">Pièces : {coins}</span>
            <span className="text-slate-600">Potions : {potions}</span>
          </div>
        </div>

        <form onSubmit={handleBuy} className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <label htmlFor="bug-qty-input" className="block text-xs font-semibold text-slate-700">
              Quantité de potions magiques (5 pièces l’unité)
            </label>
            <input
              id="bug-qty-input"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1.5 w-full font-mono text-sm px-3.5 py-2.5 rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bug className="w-4 h-4" aria-hidden="true" />
            <span>Tester l’achat</span>
          </button>
        </form>

        <p className="text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
          {shopLog}
        </p>
      </div>

      {/* Phase 2: Choose the Security Patch */}
      {bugFound && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="w-4 h-4 text-[#168061] shrink-0" aria-hidden="true" />
            <span>Étape 2 : Choisis la bonne règle pour réparer la boutique</span>
          </div>

          <div className="space-y-2">
            {PATCH_OPTIONS.map((opt) => {
              const isSelected = selectedPatch === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChoosePatch(opt.id)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? opt.correct
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                        : 'bg-amber-50 border-amber-300 text-amber-950'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {activePatchObj && (
            <div
              className={`p-3.5 rounded-xl border text-sm flex items-center gap-2 ${
                activePatchObj.correct
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              {activePatchObj.correct ? (
                <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              )}
              <span>{activePatchObj.feedback}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
