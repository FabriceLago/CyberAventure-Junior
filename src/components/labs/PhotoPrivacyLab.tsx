import { useState } from 'react';
import { Check, AlertTriangle, Trash2, RotateCcw, Send, Camera } from 'lucide-react';
import { IMAGES } from '../../data/cyberData';
import { ResilientImage } from '../ResilientImage';

interface PhotoPrivacyLabProps {
  isCompleted: boolean;
  onComplete: () => void;
}

interface MetadataField {
  id: string;
  label: string;
  value: string;
  isPrivate: boolean;
  reason: string;
}

const PHOTO_METADATA: MetadataField[] = [
  {
    id: 'meta-filename',
    label: 'Nom du fichier',
    value: 'Leo_Ecole_JulesVerne_Lyon.jpg',
    isPrivate: true,
    reason: 'Révèle le prénom, le nom de l’école et la ville !',
  },
  {
    id: 'meta-gps',
    label: 'Position GPS (EXIF)',
    value: '45.7640° N, 4.8357° E (Adresse précise)',
    isPrivate: true,
    reason: 'Donne l’endroit exact où la photo a été prise.',
  },
  {
    id: 'meta-size',
    label: 'Taille de l’image',
    value: '1920 × 1080 pixels',
    isPrivate: false,
    reason: 'Information technique sans danger pour la vie privée.',
  },
  {
    id: 'meta-school-badge',
    label: 'Détail caché (note EXIF)',
    value: 'Auteur : Léo M. — Classe CM1',
    isPrivate: true,
    reason: 'Contient des informations personnelles à ne jamais publier.',
  },
  {
    id: 'meta-format',
    label: 'Format d’image',
    value: 'JPEG standard',
    isPrivate: false,
    reason: 'Simple type de fichier, aucune donnée personnelle.',
  },
];

export function PhotoPrivacyLab({ isCompleted, onComplete }: PhotoPrivacyLabProps) {
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'unsafe' | 'clean'>(
    isCompleted ? 'clean' : 'idle'
  );

  const privateFields = PHOTO_METADATA.filter((m) => m.isPrivate);
  const remainingPrivate = privateFields.filter((m) => !removedIds.includes(m.id));

  const handleToggleRemove = (id: string) => {
    setRemovedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setStatus('idle');
  };

  const handleShareCheck = () => {
    if (remainingPrivate.length === 0) {
      setStatus('clean');
      if (!isCompleted) {
        onComplete();
      }
    } else {
      setStatus('unsafe');
    }
  };

  const handleReset = () => {
    setRemovedIds([]);
    setStatus('idle');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Défi 8 : Secrets cachés dans une photo (Métadonnées)
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Avant de partager une image sur un forum ou un jeu, inspecte les données invisibles
            cachées dans le fichier (EXIF) et efface tout ce qui révèle ta vie privée.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Réinitialiser</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Sample Photo Preview */}
        <div className="md:col-span-5 space-y-2.5">
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]">
            <ResilientImage
              src={IMAGES.hero}
              alt="Photo d’exemple d’un bureau d’enfant à inspecter avant partage"
              fallbackTitle="Photo exemple à nettoyer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate font-mono">
              {removedIds.includes('meta-filename')
                ? 'mon_bureau_cyber.jpg'
                : 'Leo_Ecole_JulesVerne_Lyon.jpg'}
            </span>
          </div>
        </div>

        {/* Metadata Inspector List */}
        <div className="md:col-span-7 space-y-2.5">
          <p className="text-xs font-semibold text-slate-700">
            Données invisibles attachées à cette photo (clique sur « Effacer » pour nettoyer) :
          </p>

          <div className="space-y-2">
            {PHOTO_METADATA.map((field) => {
              const isRemoved = removedIds.includes(field.id);
              return (
                <div
                  key={field.id}
                  className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-colors ${
                    isRemoved
                      ? 'bg-slate-50 border-slate-200 opacity-65'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{field.label}</p>
                    <p
                      className={`text-xs font-mono mt-0.5 break-all ${
                        isRemoved ? 'line-through text-slate-400' : 'text-slate-700'
                      }`}
                    >
                      {field.value}
                    </p>
                    {status !== 'idle' && field.isPrivate && !isRemoved && (
                      <p className="mt-1 text-[11px] font-semibold text-amber-800">
                        À nettoyer : {field.reason}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleRemove(field.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isRemoved
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-800 hover:border-red-200'
                    }`}
                  >
                    {isRemoved ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Effacé</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Effacer</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Share verification action */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <span className="text-xs text-slate-600 tabular-nums">
          Infos sensibles nettoyées :{' '}
          <strong className="text-slate-900">
            {privateFields.length - remainingPrivate.length} / {privateFields.length}
          </strong>
        </span>

        <button
          type="button"
          onClick={handleShareCheck}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>Vérifier avant partage</span>
        </button>
      </div>

      {status === 'clean' && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2 font-semibold">
          <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>
            Photo prête ! Plus aucune coordonnée GPS, ni prénom ni nom d’école caché dans le fichier.
          </span>
        </div>
      )}

      {status === 'unsafe' && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
          <span>
            Attention : il reste encore {remainingPrivate.length} donnée(s) personnelle(s) cachée(s)
            dans cette photo !
          </span>
        </div>
      )}
    </div>
  );
}
