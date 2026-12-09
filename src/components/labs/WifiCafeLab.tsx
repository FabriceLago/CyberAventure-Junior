import { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  Lock,
  LockOpen,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from 'lucide-react';

interface WifiCafeLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface WifiHotspot {
  id: string;
  ssid: string;
  security: 'Ouvert (sans cadenas)' | 'WPA3 (cadenas fermé)';
  safe: boolean;
  signal: string;
  explanation: string;
}

const WIFI_HOTSPOTS: WifiHotspot[] = [
  {
    id: 'free-robux',
    ssid: 'Free_Robux_WiFi_Rapide',
    security: 'Ouvert (sans cadenas)',
    safe: false,
    signal: 'Très fort',
    explanation:
      'Piège classique ! Un pirate peut nommer son propre téléphone « Free_Robux_WiFi » pour attirer les joueurs et regarder ce qu’ils envoient.',
  },
  {
    id: 'cafe-open',
    ssid: 'Cafe_Du_Parc_Gratuit',
    security: 'Ouvert (sans cadenas)',
    safe: false,
    signal: 'Moyen',
    explanation:
      'Sans mot de passe ni cadenas, tous les appareils connectés au café partagent le même air : un voisin malin peut espionner les sites sans HTTPS.',
  },
  {
    id: 'parents-4g',
    ssid: 'Partage_4G_Parents',
    security: 'WPA3 (cadenas fermé)',
    safe: true,
    signal: 'Fort',
    explanation:
      'Excellent choix ! Un partage de connexion protégé par un mot de passe (WPA2/WPA3) chiffre la liaison entre ta tablette et le téléphone de tes parents.',
  },
  {
    id: 'gare-vip',
    ssid: 'Gare_WiFi_VIP_SansMdp',
    security: 'Ouvert (sans cadenas)',
    safe: false,
    signal: 'Fort',
    explanation:
      'Méfiance : un réseau public gratuit sans mot de passe ne doit jamais servir à se connecter à un compte de jeu ou à taper un mot de passe.',
  },
];

async function makeEncryptedPreview(text: string): Promise<string> {
  try {
    const data = new TextEncoder().encode(text + '|TLS1.3-SESSION');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const bytes = Array.from(new Uint8Array(hashBuffer));
    return bytes
      .slice(0, 20)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ');
  } catch {
    return '7a 9e 4f 11 c8 2d 55 0b 91 e3 44 a2 f0 19 88 c1 3b 77 0d 5e';
  }
}

export function WifiCafeLab({ isCompleted, onComplete }: WifiCafeLabProps) {
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [pickedSafeWifi, setPickedSafeWifi] = useState(false);

  const [protocol, setProtocol] = useState<'http' | 'https'>('http');
  const [testedHttp, setTestedHttp] = useState(true);
  const [testedHttps, setTestedHttps] = useState(false);
  const [sampleMessage, setSampleMessage] = useState('pseudo=Leo9ans&score=4200');
  const [encryptedHex, setEncryptedHex] = useState('');

  useEffect(() => {
    let active = true;
    makeEncryptedPreview(sampleMessage).then((hex) => {
      if (active) setEncryptedHex(hex);
    });
    return () => {
      active = false;
    };
  }, [sampleMessage]);

  const selectedHotspot = WIFI_HOTSPOTS.find((w) => w.id === selectedHotspotId) ?? null;

  const handleSelectHotspot = (spot: WifiHotspot) => {
    setSelectedHotspotId(spot.id);
    if (spot.safe) {
      setPickedSafeWifi(true);
      if (testedHttp && testedHttps && !isCompleted) {
        onComplete();
      }
    }
  };

  const handleSwitchProtocol = (next: 'http' | 'https') => {
    setProtocol(next);
    const nextHttp = testedHttp || next === 'http';
    const nextHttps = testedHttps || next === 'https';
    setTestedHttp(nextHttp);
    setTestedHttps(nextHttps);
    if (pickedSafeWifi && nextHttp && nextHttps && !isCompleted) {
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#168061]">
          Mission 15 · Le Café Piégé (Wi-Fi public)
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#132620]">
          Choisis le bon Wi-Fi et observe ce qu’un espion voit passer
        </h2>
        <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
          Tu es au café ou à la gare avec ta tablette. Termine les 2 étapes : trouve le réseau
          protégé, puis compare un envoi en <strong>HTTP</strong> et en <strong>HTTPS</strong>.
        </p>
      </div>

      {/* Step 1: Choose the right Wi-Fi network */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#132620]">
            Étape 1 · Quel réseau Wi-Fi choisis-tu ?
          </h3>
          <span className="text-xs font-semibold text-[#168061]">
            {pickedSafeWifi ? 'Validé' : 'À trouver'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {WIFI_HOTSPOTS.map((spot) => {
            const isSelected = spot.id === selectedHotspotId;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleSelectHotspot(spot)}
                className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isSelected
                    ? spot.safe
                      ? 'bg-[#E6F4EE] border-[#168061]'
                      : 'bg-[#FEF3F2] border-[#F04438]'
                    : 'bg-[#F7FAF8] border-[#E2ECE7] hover:bg-[#EDF5F1]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      spot.safe ? 'bg-[#E6F4EE] text-[#168061]' : 'bg-white text-[#5A6E66]'
                    }`}
                  >
                    <Wifi className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-semibold text-[#132620] truncate">
                      {spot.ssid}
                    </p>
                    <p className="text-[11px] text-[#5A6E66]">
                      {spot.security} · Signal {spot.signal}
                    </p>
                  </div>
                </div>
                {spot.safe ? (
                  <Lock className="w-4 h-4 text-[#168061] shrink-0" aria-hidden="true" />
                ) : (
                  <LockOpen className="w-4 h-4 text-[#B42318] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {selectedHotspot && (
          <div
            className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
              selectedHotspot.safe
                ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
            }`}
            role="status"
          >
            {selectedHotspot.safe ? (
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{selectedHotspot.explanation}</span>
          </div>
        )}
      </div>

      {/* Step 2: Live Packet Sniffer Simulator */}
      <div className="pt-4 border-t border-[#EDF3EF] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#132620]">
            Étape 2 · L’écran du voisin indiscret sur un Wi-Fi ouvert
          </h3>
          <span className="text-xs font-semibold text-[#168061]">
            {testedHttp && testedHttps ? 'Comparé' : 'Clique sur HTTPS pour comparer'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left: Child's tablet sending data */}
          <div className="rounded-xl border border-[#DCE8E2] bg-[#F7FAF8] p-4 space-y-3">
            <p className="text-xs font-semibold text-[#132620]">Ta tablette envoie un message</p>

            <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-lg">
              <button
                type="button"
                onClick={() => handleSwitchProtocol('http')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  protocol === 'http'
                    ? 'bg-white text-[#B42318] shadow-xs'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                http:// (ouvert)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchProtocol('https')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  protocol === 'https'
                    ? 'bg-white text-[#168061] shadow-xs'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                https:// (cadenas)
              </button>
            </div>

            <div>
              <label
                htmlFor="wifi-sample-input"
                className="block text-[11px] font-medium text-[#5A6E66] mb-1"
              >
                Donnée envoyée au jeu (modifiable) :
              </label>
              <input
                id="wifi-sample-input"
                type="text"
                maxLength={48}
                value={sampleMessage}
                onChange={(e) => setSampleMessage(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
              />
            </div>

            <p className="text-[11px] text-[#5A6E66] leading-relaxed">
              {protocol === 'http'
                ? 'Sans le « s » de HTTPS, ta donnée voyage comme une carte postale que tout le café peut lire.'
                : 'Avec HTTPS, ta tablette enferme le message dans une boîte verrouillée avant de l’envoyer dans les airs.'}
            </p>
          </div>

          {/* Right: Nosy Neighbor Sniffer Screen */}
          <div className="rounded-xl bg-[#132620] text-[#E6F4EE] p-4 space-y-3 font-mono">
            <div className="flex items-center justify-between text-[11px] text-[#8ACBB3]">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Écran du voisin indiscret</span>
              </span>
              <span>{protocol === 'http' ? 'PORT 80 · CLAIR' : 'PORT 443 · TLS 1.3'}</span>
            </div>

            {protocol === 'http' ? (
              <div className="p-3 rounded-lg bg-[#2B1717] border border-[#7A271A] text-xs space-y-1.5">
                <p className="text-[#FDA29B] font-semibold">INTERCEPTÉ EN CLAIR :</p>
                <p className="text-white break-all">{sampleMessage || '(vide)'}</p>
                <p className="text-[11px] text-[#FDA29B]">
                  Le voisin lit tout ce que tu tapes !
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-[#0F3529] border border-[#1E6B52] text-xs space-y-1.5">
                <p className="text-[#75E0B5] font-semibold">CHIFFRÉ (ILLISIBLE) :</p>
                <p className="text-[#D6EFE3] break-all">{encryptedHex}</p>
                <p className="text-[11px] text-[#8ACBB3]">
                  Impossible de lire ton message sans la clé secrète !
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {isCompleted && (
        <div className="p-4 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-xs font-semibold text-[#0F5C45] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Défi validé ! Retiens la règle d’or : jamais de mot de passe sur un Wi-Fi public ouvert,
            et toujours vérifier le cadenas HTTPS.
          </span>
        </div>
      )}
    </div>
  );
}
