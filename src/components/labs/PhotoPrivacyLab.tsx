import { useEffect, useState } from 'react';
import {
  Check,
  AlertTriangle,
  Trash2,
  RotateCcw,
  Send,
  Camera,
  Upload,
  Download,
} from 'lucide-react';
import { IMAGES } from '../../content/cyberData';
import {
  inspectLocalImageFile,
  stripExifAndDownload,
  type ParsedExifReport,
} from '../../utils/exifParser';
import { validateImageUpload } from '../../utils/fileValidation';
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
  const [mode, setMode] = useState<'guided' | 'real'>('guided');
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'unsafe' | 'clean'>(
    isCompleted ? 'clean' : 'idle'
  );

  // Real local file EXIF inspector state
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [localReport, setLocalReport] = useState<ParsedExifReport | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDownloadingClean, setIsDownloadingClean] = useState(false);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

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

  const handlePickLocalFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    const check = await validateImageUpload(file);
    if (!check.ok) {
      setUploadError(check.error || 'Fichier image refusé.');
      e.target.value = '';
      return;
    }

    if (localPreview) {
      URL.revokeObjectURL(localPreview);
    }

    const { report, previewUrl } = await inspectLocalImageFile(file);
    setLocalPreview(previewUrl);
    setLocalReport(report);
    e.target.value = '';
  };

  const handleDownloadStripped = async () => {
    if (!localPreview) return;
    setIsDownloadingClean(true);
    try {
      await stripExifAndDownload(localPreview);
      if (!isCompleted) {
        onComplete();
      }
    } finally {
      setIsDownloadingClean(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#132620]">
            Défi 8 : Secrets cachés dans une photo (Métadonnées EXIF)
          </h3>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Entraîne-toi sur la photo d’exemple ou inspecte réellement les métadonnées EXIF d’une
            photo de ton appareil (tout reste 100 % sur cet ordinateur).
          </p>
        </div>

        {/* Guided vs Real Local Photo Mode Switcher */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('guided')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'guided'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            Défi guidé
          </button>
          <button
            type="button"
            onClick={() => setMode('real')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'real'
                ? 'bg-white text-[#132620] shadow-xs'
                : 'text-[#5A6E66] hover:text-[#132620]'
            }`}
          >
            Tester une vraie photo
          </button>
        </div>
      </div>

      {mode === 'guided' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Sample Photo Preview */}
            <div className="md:col-span-5 space-y-2.5">
              <div className="rounded-xl overflow-hidden border border-[#E2ECE7] bg-[#F3F7F5] aspect-[4/3]">
                <ResilientImage
                  src={IMAGES.hero}
                  alt="Photo d’exemple d’un bureau d’enfant à inspecter avant partage"
                  fallbackTitle="Photo exemple à nettoyer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#5A6E66]">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate font-mono">
                    {removedIds.includes('meta-filename')
                      ? 'mon_bureau_cyber.jpg'
                      : 'Leo_Ecole_JulesVerne_Lyon.jpg'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#5A6E66] hover:text-[#132620] cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Metadata Inspector List */}
            <div className="md:col-span-7 space-y-2.5">
              <p className="text-xs font-semibold text-[#132620]">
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
                          ? 'bg-[#F7FAF8] border-[#E2ECE7] opacity-65'
                          : 'bg-white border-[#E2ECE7]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#132620]">{field.label}</p>
                        <p
                          className={`text-xs font-mono mt-0.5 break-all ${
                            isRemoved ? 'line-through text-[#89A096]' : 'text-[#2A3E36]'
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
                            ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
                            : 'bg-[#F7FAF8] border-[#DCE8E2] text-[#2A3E36] hover:bg-red-50 hover:text-red-800 hover:border-red-200'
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

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="text-xs text-[#5A6E66] tabular-nums">
              Infos sensibles nettoyées :{' '}
              <strong className="text-[#132620]">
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
            <div className="p-3.5 rounded-xl bg-[#E6F4EE] border border-[#B6D9CA] text-sm text-[#0F5C45] flex items-center gap-2 font-semibold">
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Photo prête ! Plus aucune coordonnée GPS, ni prénom ni nom d’école caché dans le
                fichier.
              </span>
            </div>
          )}

          {status === 'unsafe' && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <span>
                Attention : il reste encore {remainingPrivate.length} donnée(s) personnelle(s)
                cachée(s) dans cette photo !
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-5">
          <label className="flex flex-col items-center justify-center gap-2.5 p-6 rounded-xl border-2 border-dashed border-[#C5D6CE] bg-[#F7FAF8] hover:bg-[#E6F4EE]/50 transition-colors cursor-pointer text-center">
            <Upload className="w-6 h-6 text-[#168061]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#132620]">
                Choisir une photo JPEG / PNG / WebP (max 5 Mo)
              </p>
              <p className="text-xs text-[#5A6E66] mt-0.5">
                Lecture binaire 100 % locale dans le navigateur — aucune image n’est envoyée en
                ligne.
              </p>
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePickLocalFile}
              className="sr-only"
            />
          </label>
          {uploadError && (
            <p className="text-xs font-semibold text-[#B42318]" role="status">
              {uploadError}
            </p>
          )}

          {localReport && localPreview && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-5 space-y-3">
                <div className="rounded-xl overflow-hidden border border-[#E2ECE7] bg-[#F3F7F5] aspect-[4/3]">
                  <img
                    src={localPreview}
                    alt="Aperçu local de la photo sélectionnée"
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  disabled={isDownloadingClean}
                  onClick={handleDownloadStripped}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isDownloadingClean
                      ? 'Nettoyage...'
                      : 'Télécharger une copie sans EXIF'}
                  </span>
                </button>
              </div>

              <div className="md:col-span-7 bg-[#F7FAF8] border border-[#E2ECE7] rounded-xl p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2ECE7]">
                  <span className="font-semibold text-[#132620]">
                    Rapport d’inspection binaire
                  </span>
                  <span
                    className={`font-semibold ${
                      localReport.hasExifSegment ? 'text-amber-800' : 'text-[#168061]'
                    }`}
                  >
                    {localReport.hasExifSegment
                      ? 'Bloc EXIF détecté'
                      : 'Aucun bloc EXIF détecté'}
                  </span>
                </div>

                <dl className="divide-y divide-[#E7F0EB] tabular-nums">
                  <div className="py-2 flex justify-between gap-3">
                    <dt className="text-[#5A6E66]">Nom du fichier</dt>
                    <dd className="font-mono text-[#132620] text-right break-all">
                      {localReport.fileName}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between gap-3">
                    <dt className="text-[#5A6E66]">Dimensions &amp; poids</dt>
                    <dd className="font-mono text-[#132620]">
                      {localReport.width} × {localReport.height} px · {localReport.fileSizeLabel}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between gap-3">
                    <dt className="text-[#5A6E66]">Appareil photo (EXIF)</dt>
                    <dd className="font-mono text-[#132620] text-right">
                      {localReport.cameraMake || localReport.cameraModel
                        ? `${localReport.cameraMake ?? ''} ${localReport.cameraModel ?? ''}`.trim()
                        : 'Non renseigné'}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between gap-3">
                    <dt className="text-[#5A6E66]">Date de prise de vue</dt>
                    <dd className="font-mono text-[#132620] text-right">
                      {localReport.dateTimeOriginal || localReport.lastModifiedLabel}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between gap-3">
                    <dt className="text-[#5A6E66]">Position GPS (EXIF)</dt>
                    <dd
                      className={`font-mono text-right ${
                        localReport.gpsCoordinates
                          ? 'text-red-700 font-semibold'
                          : 'text-[#168061]'
                      }`}
                    >
                      {localReport.gpsCoordinates || 'Aucune coordonnée GPS'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
