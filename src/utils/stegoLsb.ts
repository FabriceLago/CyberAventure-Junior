const MAGIC_PREFIX = 'CYB1:';

export function drawCoverCardToCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  // Soft sage-mint botanical geometric background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#E6F4EE');
  grad.addColorStop(1, '#C9E8DA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle geometric grid circles
  ctx.strokeStyle = 'rgba(22, 128, 97, 0.14)';
  ctx.lineWidth = 2;
  for (let r = 36; r <= 180; r += 36) {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Stylized shield emblem
  ctx.fillStyle = '#168061';
  ctx.beginPath();
  ctx.moveTo(w / 2, 34);
  ctx.lineTo(w / 2 + 54, 56);
  ctx.lineTo(w / 2 + 44, 124);
  ctx.lineTo(w / 2, 158);
  ctx.lineTo(w / 2 - 44, 124);
  ctx.lineTo(w / 2 - 54, 56);
  ctx.closePath();
  ctx.fill();

  // Inner bright star / compass motif
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(w / 2, 92, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#168061';
  ctx.beginPath();
  ctx.arc(w / 2, 92, 7, 0, Math.PI * 2);
  ctx.fill();

  // Subtle footer caption drawn on image
  ctx.fillStyle = '#132620';
  ctx.font = '600 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Carte CyberAventure · Image PNG', w / 2, h - 18);
}

export function encodeMessageIntoCanvas(canvas: HTMLCanvasElement, secret: string): string {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponible');

  drawCoverCardToCanvas(canvas);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const payloadText = `${MAGIC_PREFIX}${secret}`;
  const payloadBytes = new TextEncoder().encode(payloadText);

  // 2 bytes for payload length (max 65535 bytes) + payload bytes
  const fullBytes = new Uint8Array(2 + payloadBytes.length);
  fullBytes[0] = (payloadBytes.length >> 8) & 0xff;
  fullBytes[1] = payloadBytes.length & 0xff;
  fullBytes.set(payloadBytes, 2);

  const totalBits = fullBytes.length * 8;
  const maxBits = Math.floor((data.length / 4) * 3);
  if (totalBits > maxBits) {
    throw new Error('Message trop long pour cette image.');
  }

  let bitIndex = 0;
  for (let i = 0; i < data.length && bitIndex < totalBits; i += 4) {
    for (let channel = 0; channel < 3 && bitIndex < totalBits; channel++) {
      const bytePos = Math.floor(bitIndex / 8);
      const bitPos = 7 - (bitIndex % 8);
      const bit = (fullBytes[bytePos] >> bitPos) & 1;
      data[i + channel] = (data[i + channel] & 0xfe) | bit;
      bitIndex++;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function decodeMessageFromImageData(imageData: ImageData): string | null {
  const data = imageData.data;

  const readBit = (bitIdx: number): number => {
    const pixelIndex = Math.floor(bitIdx / 3);
    const channel = bitIdx % 3;
    const dataOffset = pixelIndex * 4 + channel;
    if (dataOffset >= data.length) return 0;
    return data[dataOffset] & 1;
  };

  const readByte = (byteIdx: number): number => {
    let val = 0;
    for (let b = 0; b < 8; b++) {
      val = (val << 1) | readBit(byteIdx * 8 + b);
    }
    return val;
  };

  const length = (readByte(0) << 8) | readByte(1);
  if (length <= MAGIC_PREFIX.length || length > 2000) {
    return null;
  }

  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = readByte(2 + i);
  }

  const decoded = new TextDecoder().decode(bytes);
  if (!decoded.startsWith(MAGIC_PREFIX)) {
    return null;
  }

  return decoded.slice(MAGIC_PREFIX.length);
}

export async function decodeMessageFromPngUrl(url: string): Promise<string | null> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = url;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return decodeMessageFromImageData(imageData);
}
