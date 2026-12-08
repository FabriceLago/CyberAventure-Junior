export interface ParsedExifReport {
  fileName: string;
  fileSizeLabel: string;
  mimeType: string;
  lastModifiedLabel: string;
  width: number;
  height: number;
  cameraMake?: string;
  cameraModel?: string;
  dateTimeOriginal?: string;
  software?: string;
  gpsCoordinates?: string;
  hasExifSegment: boolean;
}

function readAscii(view: DataView, offset: number, length: number): string {
  let out = '';
  const end = Math.min(offset + length, view.byteLength);
  for (let i = offset; i < end; i++) {
    const code = view.getUint8(i);
    if (code === 0) break;
    if (code >= 32 && code <= 126) {
      out += String.fromCharCode(code);
    }
  }
  return out.trim();
}

function readRational(view: DataView, offset: number, littleEndian: boolean): number {
  if (offset + 8 > view.byteLength) return 0;
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  return den === 0 ? 0 : num / den;
}

function dmsToDecimal(
  view: DataView,
  offset: number,
  littleEndian: boolean,
  ref: string
): number | null {
  if (offset + 24 > view.byteLength) return null;
  const deg = readRational(view, offset, littleEndian);
  const min = readRational(view, offset + 8, littleEndian);
  const sec = readRational(view, offset + 16, littleEndian);
  let decimal = deg + min / 60 + sec / 3600;
  if (ref === 'S' || ref === 'W') {
    decimal = -decimal;
  }
  return Number.isFinite(decimal) ? decimal : null;
}

function parseIfdStrings(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  littleEndian: boolean
): Record<number, { value?: string; rawOffset?: number; count?: number }> {
  const result: Record<number, { value?: string; rawOffset?: number; count?: number }> = {};
  const absOffset = tiffStart + ifdOffset;
  if (absOffset + 2 > view.byteLength) return result;

  const entryCount = view.getUint16(absOffset, littleEndian);
  for (let i = 0; i < entryCount; i++) {
    const entryOffset = absOffset + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;

    const tag = view.getUint16(entryOffset, littleEndian);
    const type = view.getUint16(entryOffset + 2, littleEndian);
    const count = view.getUint32(entryOffset + 4, littleEndian);

    if (type === 2) {
      // ASCII string
      const valueOffset =
        count <= 4 ? entryOffset + 8 : tiffStart + view.getUint32(entryOffset + 8, littleEndian);
      result[tag] = { value: readAscii(view, valueOffset, count), count };
    } else if (type === 4 && count === 1) {
      // LONG pointer (e.g., ExifIFD or GPSInfoIFD)
      result[tag] = { rawOffset: view.getUint32(entryOffset + 8, littleEndian), count };
    } else if (type === 5) {
      // RATIONAL array (e.g., GPS lat/lon)
      const valueOffset = tiffStart + view.getUint32(entryOffset + 8, littleEndian);
      result[tag] = { rawOffset: valueOffset, count };
    }
  }
  return result;
}

function extractJpegExif(buffer: ArrayBuffer): Partial<ParsedExifReport> {
  const view = new DataView(buffer);
  if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
    return { hasExifSegment: false };
  }

  let offset = 2;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset, false);
    offset += 2;
    if (marker === 0xffda || marker === 0xffd9) break;
    const size = view.getUint16(offset, false);
    if (size < 2) break;

    if (marker === 0xffe1 && offset + 8 < view.byteLength) {
      const header = readAscii(view, offset + 2, 4);
      if (header === 'Exif') {
        const tiffStart = offset + 8;
        if (tiffStart + 8 > view.byteLength) break;

        const endianTag = view.getUint16(tiffStart, false);
        const littleEndian = endianTag === 0x4949;
        const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
        const ifd0 = parseIfdStrings(view, tiffStart, firstIfdOffset, littleEndian);

        const cameraMake = ifd0[0x010f]?.value;
        const cameraModel = ifd0[0x0110]?.value;
        const software = ifd0[0x0131]?.value;
        let dateTimeOriginal = ifd0[0x0132]?.value;

        const exifSubIfd = ifd0[0x8769]?.rawOffset;
        if (exifSubIfd) {
          const exifTags = parseIfdStrings(view, tiffStart, exifSubIfd, littleEndian);
          if (exifTags[0x9003]?.value) {
            dateTimeOriginal = exifTags[0x9003].value;
          }
        }

        let gpsCoordinates: string | undefined;
        const gpsSubIfd = ifd0[0x8825]?.rawOffset;
        if (gpsSubIfd) {
          const gpsTags = parseIfdStrings(view, tiffStart, gpsSubIfd, littleEndian);
          const latRef = gpsTags[0x0001]?.value || 'N';
          const latOffset = gpsTags[0x0002]?.rawOffset;
          const lonRef = gpsTags[0x0003]?.value || 'E';
          const lonOffset = gpsTags[0x0004]?.rawOffset;

          if (latOffset !== undefined && lonOffset !== undefined) {
            const lat = dmsToDecimal(view, latOffset, littleEndian, latRef);
            const lon = dmsToDecimal(view, lonOffset, littleEndian, lonRef);
            if (lat !== null && lon !== null) {
              gpsCoordinates = `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
            }
          }
        }

        return {
          hasExifSegment: true,
          cameraMake,
          cameraModel,
          dateTimeOriginal,
          software,
          gpsCoordinates,
        };
      }
    }

    offset += size;
  }

  return { hasExifSegment: false };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} octets`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

export async function inspectLocalImageFile(
  file: File
): Promise<{ report: ParsedExifReport; previewUrl: string }> {
  const buffer = await file.arrayBuffer();
  const exif = extractJpegExif(buffer);
  const previewUrl = URL.createObjectURL(file);

  const dimensions = await new Promise<{ width: number; height: number }>((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = previewUrl;
  });

  return {
    previewUrl,
    report: {
      fileName: file.name,
      fileSizeLabel: formatBytes(file.size),
      mimeType: file.type || 'image',
      lastModifiedLabel: new Date(file.lastModified).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      width: dimensions.width,
      height: dimensions.height,
      ...exif,
      hasExifSegment: Boolean(exif.hasExifSegment),
    },
  };
}

export async function stripExifAndDownload(previewUrl: string): Promise<void> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = previewUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(img, 0, 0);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
  );
  if (!blob) return;

  const cleanUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = cleanUrl;
  link.download = 'photo_nettoyee_sans_exif.jpg';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(cleanUrl), 1000);
}
