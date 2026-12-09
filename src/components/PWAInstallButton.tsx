import { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title="Installer l’application sur cette tablette ou cet ordinateur"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Installer l’appli</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuideModal(true)}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#5A6E66] hover:text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title="Installer en mode tablette hors-ligne"
      >
        <Smartphone className="w-3.5 h-3.5 text-[#168061]" aria-hidden="true" />
        <span className="hidden md:inline">Mode tablette</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#132620]/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2ECE7] p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#168061]">
                  Application hors-ligne (PWA)
                </p>
                <h2 id="pwa-guide-title" className="mt-1 text-lg font-bold text-[#132620]">
                  Installer CyberAventure sur tablette
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[#5A6E66] hover:bg-[#F3F7F5] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-sm text-[#2A3E36] leading-relaxed list-decimal list-inside">
                <li>
                  Appuie sur le bouton <strong>Partager</strong> (carré avec une flèche vers le
                  haut) dans la barre de Safari.
                </li>
                <li>
                  Fais défiler puis touche <strong>Sur l’écran d’accueil</strong>.
                </li>
                <li>
                  Confirme sur <strong>Ajouter</strong> : les 20 défis fonctionneront même sans
                  Wi-Fi !
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-sm text-[#2A3E36] leading-relaxed list-decimal list-inside">
                <li>
                  Ouvre le menu de ton navigateur (icône <strong>⋮</strong> ou icône d’installation
                  dans la barre d’adresse).
                </li>
                <li>
                  Choisis <strong>Installer l’application</strong> ou{' '}
                  <strong>Ajouter à l’écran d’accueil</strong>.
                </li>
                <li>
                  L’icône CyberJunior apparaîtra comme une vraie appli plein écran, jouable hors
                  connexion.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-xl bg-[#132620] text-[#E6F4EE] border border-[#2C4F43] px-3.5 py-2 text-xs font-medium shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#7DE0B8] shrink-0" aria-hidden="true" />
      <span>Mode hors-ligne actif · Les 20 défis restent jouables localement</span>
    </div>
  );
}
