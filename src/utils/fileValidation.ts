// Client-side file type, magic-byte signature, size, and URL safety validators

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 Mo max
export const MAX_JSON_BACKUP_BYTES = 100 * 1024; // 100 Ko max

export interface FileCheckResult {
  ok: boolean;
  error?: string;
}

async function readLeadingBytes(file: File, length: number): Promise<Uint8Array> {
  const slice = file.slice(0, length);
  const buffer = await slice.arrayBuffer();
  return new Uint8Array(buffer);
}

function isJpegSignature(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function isPngSignature(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  );
}

function isWebpSignature(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

export async function validateImageUpload(
  file: File,
  options: { pngOnly?: boolean } = {}
): Promise<FileCheckResult> {
  if (file.size === 0) {
    return { ok: false, error: 'Le fichier sélectionné est vide.' };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: 'Image trop volumineuse : limite fixée à 5 Mo pour protéger le navigateur.',
    };
  }

  const allowedMimes = options.pngOnly
    ? ['image/png']
    : ['image/jpeg', 'image/png', 'image/webp'];

  if (file.type && !allowedMimes.includes(file.type)) {
    return {
      ok: false,
      error: options.pngOnly
        ? 'Format refusé : seuls les vrais fichiers PNG sont acceptés.'
        : 'Format refusé : utilisez une image JPEG, PNG ou WebP.',
    };
  }

  const header = await readLeadingBytes(file, 12);
  if (options.pngOnly) {
    if (!isPngSignature(header)) {
      return {
        ok: false,
        error: 'Signature binaire invalide : ce fichier n’est pas un vrai PNG.',
      };
    }
    return { ok: true };
  }

  if (!isJpegSignature(header) && !isPngSignature(header) && !isWebpSignature(header)) {
    return {
      ok: false,
      error: 'Signature binaire invalide : le contenu ne correspond pas à une image JPEG, PNG ou WebP.',
    };
  }

  return { ok: true };
}

export function validateJsonBackupFile(file: File): FileCheckResult {
  if (file.size === 0) {
    return { ok: false, error: 'Le fichier de sauvegarde est vide.' };
  }
  if (file.size > MAX_JSON_BACKUP_BYTES) {
    return {
      ok: false,
      error: 'Fichier trop volumineux : une sauvegarde JSON ne dépasse pas 100 Ko.',
    };
  }
  const lowerName = file.name.toLowerCase();
  const mimeOk =
    !file.type || file.type === 'application/json' || file.type === 'text/plain';
  if (!lowerName.endsWith('.json') || !mimeOk) {
    return {
      ok: false,
      error: 'Type de fichier refusé : importez uniquement un fichier .json exporté ici.',
    };
  }
  return { ok: true };
}

export function safeExternalHttpsUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Reject malformed URLs
  }
  return '#';
}
