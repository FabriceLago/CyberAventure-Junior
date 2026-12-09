import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  FileCode2,
  HardDrive,
  Lock,
  RotateCcw,
  ShieldCheck,
  Usb,
} from 'lucide-react';

interface BackupVaultLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface KidFile {
  id: string;
  name: string;
  kind: string;
}

const KID_FILES: KidFile[] = [
  { id: 'f1', name: 'mon_jeu_scratch.sb3', kind: 'Projet Scratch' },
  { id: 'f2', name: 'dessin_dragon_vert.png', kind: 'Dessin' },
  { id: 'f3', name: 'expose_volcans.pdf', kind: 'Devoir école' },
  { id: 'f4', name: 'porte_roblox_privee.rbxl', kind: 'Monde Roblox' },
];

export function BackupVaultLab({ isCompleted, onComplete }: BackupVaultLabProps) {
  const [backedUpIds, setBackedUpIds] = useState<string[]>([]);
  const [usbUnplugged, setUsbUnplugged] = useState(false);
  const [attacked, setAttacked] = useState(false);
  const [restored, setRestored] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const allBackedUp = backedUpIds.length === KID_FILES.length;

  const handleBackupFile = (id: string) => {
    if (usbUnplugged || attacked) return;
    setBackedUpIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setFeedback(null);
  };

  const handleBackupAll = () => {
    if (usbUnplugged || attacked) return;
    setBackedUpIds(KID_FILES.map((f) => f.id));
    setFeedback({
      ok: true,
      text: 'Super ! Les 4 fichiers sont copiés sur ta clé USB. Pense maintenant à la débrancher !',
    });
  };

  const handleSimulateAttack = () => {
    setAttacked(true);
    setRestored(false);
    if (!usbUnplugged && backedUpIds.length > 0) {
      // Lesson: if USB stays plugged in, ransomware locks it too!
      setFeedback({
        ok: false,
        text: 'Oh non ! Comme la clé USB était encore branchée, le virus farceur a aussi bloqué la clé ! Recommence et débranche bien la clé avant.',
      });
      setBackedUpIds([]);
    } else if (backedUpIds.length === 0) {
      setFeedback({
        ok: false,
        text: 'Aïe ! Le virus farceur a verrouillé tous tes fichiers et tu n’avais aucune sauvegarde sur la clé USB ! Recommence en faisant ta sauvegarde d’abord.',
      });
    } else {
      setFeedback({
        ok: true,
        text: 'Le virus farceur a verrouillé l’ordinateur… MAIS ta clé USB était débranchée en sécurité ! Tu peux tout restaurer sans jamais payer.',
      });
    }
  };

  const handlePayRansomTrap = () => {
    setFeedback({
      ok: false,
      text: 'Mauvaise idée ! On ne paie JAMAIS un rançongiciel : rien ne garantit que le pirate rende les fichiers. Utilise plutôt ta sauvegarde !',
    });
  };

  const handleRestoreFromUsb = () => {
    if (!usbUnplugged || !allBackedUp) {
      setFeedback({
        ok: false,
        text: 'Impossible de tout restaurer sans une sauvegarde complète débranchée avant l’attaque. Clique sur Recommencer !',
      });
      return;
    }
    setAttacked(false);
    setRestored(true);
    setFeedback({
      ok: true,
      text: 'Victoire ! En 1 clic, tes 4 créations sont revenues intactes depuis ta clé USB de secours. Le virus farceur a perdu !',
    });
    if (!isCompleted) {
      onComplete();
    }
  };

  const handleReset = () => {
    setBackedUpIds([]);
    setUsbUnplugged(false);
    setAttacked(false);
    setRestored(false);
    setFeedback(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Mission 20 · Sauvegarde hors-ligne vs Virus farceur
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Le Jeu du Coffre de Secours (Backup)
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Protège tes 4 trésors numériques : copie-les sur la clé USB, <strong>débranche</strong>{' '}
            la clé pour la mettre hors-ligne, puis teste l’attaque du virus farceur pour voir
            comment tout récupérer sans jamais payer !
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#5A6E66] hover:text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Recommencer</span>
        </button>
      </div>

      {/* Split PC vs USB Vault */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* PC Disk */}
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            attacked
              ? 'bg-[#FEF3F2] border-[#F04438]'
              : 'bg-[#F7FAF8] border-[#DCE8E2]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[#132620]">
              <HardDrive className="w-4 h-4 text-[#168061]" aria-hidden="true" />
              <span>Ordinateur familial</span>
            </span>
            <span
              className={`text-[11px] font-semibold ${
                attacked ? 'text-[#B42318]' : 'text-[#168061]'
              }`}
            >
              {attacked ? 'VERROUILLÉ PAR VIRUS' : restored ? 'Restauré et sain' : 'Sain'}
            </span>
          </div>

          <div className="space-y-2">
            {KID_FILES.map((file) => {
              const copied = backedUpIds.includes(file.id);
              return (
                <div
                  key={file.id}
                  className="p-2.5 rounded-xl bg-white border border-[#E2ECE7] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {attacked ? (
                      <Lock className="w-3.5 h-3.5 text-[#B42318] shrink-0" aria-hidden="true" />
                    ) : (
                      <FileCode2 className="w-3.5 h-3.5 text-[#168061] shrink-0" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <p className="font-mono font-semibold text-[#132620] truncate">
                        {attacked ? `${file.name}.BLOQUE` : file.name}
                      </p>
                      <p className="text-[11px] text-[#5A6E66]">{file.kind}</p>
                    </div>
                  </div>

                  {!attacked && !usbUnplugged && (
                    <button
                      type="button"
                      onClick={() => handleBackupFile(file.id)}
                      disabled={copied}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        copied
                          ? 'bg-[#E6F4EE] text-[#0F5C45]'
                          : 'bg-[#F3F7F5] text-[#132620] hover:bg-[#E6F4EE]'
                      }`}
                    >
                      {copied ? 'Copié ✓' : 'Copier →'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* USB Offline Backup Vault */}
        <div className="rounded-2xl border border-[#DCE8E2] bg-[#F7FAF8] p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-[#132620]">
                <Usb className="w-4 h-4 text-[#168061]" aria-hidden="true" />
                <span>Clé USB de secours ({backedUpIds.length}/{KID_FILES.length})</span>
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  usbUnplugged ? 'text-[#168061]' : 'text-[#B54708]'
                }`}
              >
                {usbUnplugged ? 'Débranchée (à l’abri)' : 'Branchée au PC'}
              </span>
            </div>

            {backedUpIds.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-[#C5D6CE] bg-white text-center text-xs text-[#5A6E66]">
                Clé USB vide pour l’instant. Copie tes 4 fichiers ici !
              </div>
            ) : (
              <ul className="space-y-1.5">
                {KID_FILES.filter((f) => backedUpIds.includes(f.id)).map((file) => (
                  <li
                    key={file.id}
                    className="p-2 rounded-lg bg-[#E6F4EE]/70 border border-[#B6D9CA] text-xs font-mono text-[#0F5C45] flex items-center gap-2"
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{file.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {!attacked && !usbUnplugged && (
              <button
                type="button"
                onClick={handleBackupAll}
                className="flex-1 px-3 py-2 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Tout copier sur la clé
              </button>
            )}
            {!attacked && (
              <button
                type="button"
                onClick={() => {
                  setUsbUnplugged((prev) => !prev);
                  setFeedback(null);
                }}
                className={`flex-1 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                  usbUnplugged
                    ? 'bg-[#168061] border-[#168061] text-white'
                    : 'bg-white border-[#DCE8E2] text-[#132620] hover:bg-[#EDF5F1]'
                }`}
              >
                {usbUnplugged ? 'Clé rangée hors-ligne ✓' : 'Débrancher la clé USB'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Action Bar: Simulate Attack or Respond to Ransomware */}
      {!attacked ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#5A6E66]">
            Astuce : une sauvegarde reste protégée seulement si la clé est <strong>débranchée</strong> !
          </p>
          <button
            type="button"
            onClick={handleSimulateAttack}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#B42318] hover:bg-[#912018] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            <span>Tester l’attaque du virus farceur</span>
          </button>
        </div>
      ) : (
        <div className="rounded-xl bg-[#132620] text-[#E6F4EE] p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-mono font-semibold text-[#FDA29B]">
              ALERTE RANÇONGICIEL (SIMULATION)
            </p>
            <p className="text-sm font-semibold text-white">
              « Haha ! Tous tes fichiers sont verrouillés ! Envoie 500 pièces d’or pour la clé ! »
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleRestoreFromUsb}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Refuser de payer &amp; Restaurer depuis la clé USB</span>
            </button>
            <button
              type="button"
              onClick={handlePayRansomTrap}
              className="px-4 py-2.5 text-xs font-semibold text-[#FDA29B] bg-[#2B1717] hover:bg-[#3A1E1E] border border-[#7A271A] rounded-xl transition-colors cursor-pointer"
            >
              Payer le pirate
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs leading-relaxed ${
            feedback.ok
              ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
              : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
          }`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-xs font-semibold text-[#0F5C45] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Grâce à la sauvegarde hors-ligne, aucun virus farceur ne peut voler tes
            créations.
          </span>
        </div>
      )}
    </div>
  );
}
