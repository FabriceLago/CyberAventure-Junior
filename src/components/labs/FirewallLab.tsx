import { useEffect, useState } from 'react';
import { Play, RotateCcw, Check, AlertTriangle, Shield } from 'lucide-react';
import { FIREWALL_PACKETS, type FirewallPacket } from '../../content/cyberData';

interface FirewallLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface RuleState {
  blockExe: boolean;
  blockPhishing: boolean;
  allowTrusted: boolean;
}

export function FirewallLab({ isCompleted, onComplete }: FirewallLabProps) {
  const [rules, setRules] = useState<RuleState>({
    blockExe: false,
    blockPhishing: false,
    allowTrusted: true,
  });
  const [isRunning, setIsRunning] = useState(false);
  const [processedCount, setProcessedCount] = useState(0);

  const evaluatePacket = (packet: FirewallPacket): 'blocked' | 'allowed' => {
    if (packet.type === 'unknown_exe') {
      return rules.blockExe ? 'blocked' : 'allowed';
    }
    if (packet.type === 'phishing_link') {
      return rules.blockPhishing ? 'blocked' : 'allowed';
    }
    return rules.allowTrusted ? 'allowed' : 'blocked';
  };

  useEffect(() => {
    if (!isRunning) return;
    if (processedCount >= FIREWALL_PACKETS.length) {
      setIsRunning(false);
      const allPerfect = FIREWALL_PACKETS.every((pkt) => {
        const decision = evaluatePacket(pkt);
        return pkt.isThreat ? decision === 'blocked' : decision === 'allowed';
      });
      if (allPerfect && !isCompleted) {
        onComplete();
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setProcessedCount((prev) => prev + 1);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [isRunning, processedCount, rules, isCompleted, onComplete]);

  const handleStart = () => {
    setProcessedCount(0);
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setProcessedCount(0);
  };

  const processedPackets = FIREWALL_PACKETS.slice(0, processedCount);
  const threatsBlocked = processedPackets.filter(
    (p) => p.isThreat && evaluatePacket(p) === 'blocked'
  ).length;
  const threatsLeaked = processedPackets.filter(
    (p) => p.isThreat && evaluatePacket(p) === 'allowed'
  ).length;
  const safeArrived = processedPackets.filter(
    (p) => !p.isThreat && evaluatePacket(p) === 'allowed'
  ).length;
  const safeBlocked = processedPackets.filter(
    (p) => !p.isThreat && evaluatePacket(p) === 'blocked'
  ).length;

  const simulationFinished = processedCount === FIREWALL_PACKETS.length && !isRunning;
  const perfectRun = simulationFinished && threatsLeaked === 0 && safeBlocked === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Défi 4 : Pare-feu en blocs (Logique façon Scratch)
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Programme 3 règles <span className="font-mono text-slate-800">SI … ALORS</span> pour
            bloquer les virus et les pièges tout en laissant passer tes devoirs et tes dessins.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleStart}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isRunning ? 'Simulation...' : 'Lancer la simulation'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </div>

      {/* Scratch-style Rule Blocks */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-slate-700">
          Clique sur chaque règle pour choisir l’action du pare-feu :
        </p>

        <div className="grid grid-cols-1 gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
            <div className="text-sm text-slate-900">
              <span className="font-mono font-semibold text-amber-900">SI</span> le fichier finit par{' '}
              <span className="font-mono font-semibold">.exe</span> d’une source inconnue{' '}
              <span className="font-mono font-semibold text-amber-900">ALORS</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setRules((r) => ({ ...r, blockExe: !r.blockExe }));
                setProcessedCount(0);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rules.blockExe
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
            >
              {rules.blockExe ? 'BLOQUER (Bouclier actif)' : 'LAISSER PASSER'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#E6F4EE]/70 border border-[#B6D9CA]">
            <div className="text-sm text-[#132620]">
              <span className="font-mono font-semibold text-[#0F5C45]">SI</span> un lien promet un
              cadeau suspect (<span className="font-mono font-semibold">.xyz</span>){' '}
              <span className="font-mono font-semibold text-[#0F5C45]">ALORS</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setRules((r) => ({ ...r, blockPhishing: !r.blockPhishing }));
                setProcessedCount(0);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rules.blockPhishing
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
            >
              {rules.blockPhishing ? 'BLOQUER (Bouclier actif)' : 'LAISSER PASSER'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-sm text-slate-900">
              <span className="font-mono font-semibold text-slate-800">SI</span> c’est un devoir, un
              dessin Scratch ou une mise à jour officielle{' '}
              <span className="font-mono font-semibold text-slate-800">ALORS</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setRules((r) => ({ ...r, allowTrusted: !r.allowTrusted }));
                setProcessedCount(0);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rules.allowTrusted
                  ? 'bg-[#168061] border-[#168061] text-white'
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
            >
              {rules.allowTrusted ? 'AUTORISER' : 'BLOQUER'}
            </button>
          </div>
        </div>
      </div>

      {/* Flow Diagram Visualization */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
        <div className="grid grid-cols-3 items-center text-center text-xs font-semibold text-slate-600">
          <div className="p-2 rounded-lg bg-white border border-slate-200">Internet</div>
          <div className="flex flex-col items-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#168061] text-white">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pare-feu</span>
            </span>
          </div>
          <div className="p-2 rounded-lg bg-white border border-slate-200">Ordinateur</div>
        </div>

        {/* Packet Flow Table */}
        <div className="divide-y divide-slate-200 border-t border-slate-200">
          {FIREWALL_PACKETS.map((packet, idx) => {
            const isProcessed = idx < processedCount;
            const decision = evaluatePacket(packet);
            const goodOutcome = packet.isThreat ? decision === 'blocked' : decision === 'allowed';

            return (
              <div
                key={packet.id}
                className={`py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs transition-opacity duration-200 ${
                  isProcessed ? 'opacity-100' : 'opacity-45'
                }`}
              >
                <div className="min-w-0">
                  <span className="font-mono font-medium text-slate-900">{packet.label}</span>
                  <span className="text-slate-500"> · {packet.source}</span>
                </div>

                {isProcessed ? (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 ${
                      goodOutcome ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {goodOutcome ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {decision === 'blocked'
                        ? packet.isThreat
                          ? 'Menace bloquée'
                          : 'Fichier utile bloqué par erreur'
                        : packet.isThreat
                        ? 'Danger passé !'
                        : 'Arrivé en sécurité'}
                    </span>
                  </span>
                ) : (
                  <span className="text-slate-400">En attente</span>
                )}
              </div>
            );
          })}
        </div>

        {simulationFinished && (
          <div
            className={`p-3.5 rounded-xl border text-sm ${
              perfectRun
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {perfectRun ? (
              <p className="font-semibold flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                Parfait ! 3 menaces bloquées et 3 fichiers utiles livrés sans erreur.
              </p>
            ) : (
              <p className="font-medium">
                Résultat : {threatsBlocked}/3 menaces bloquées, {threatsLeaked} danger(s) passé(s),{' '}
                {safeArrived}/3 fichiers utiles reçus. Ajuste tes blocs et relance !
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
