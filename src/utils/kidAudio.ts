// Local browser audio helpers: gentle Web Audio chimes + French Web Speech read-aloud.
// Zero external network requests or third-party assets.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playToneSequence(notes: { freq: number; start: number; duration: number; gain: number }[]) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note.freq, now + note.start);

    gainNode.gain.setValueAtTime(0.0001, now + note.start);
    gainNode.gain.exponentialRampToValueAtTime(note.gain, now + note.start + 0.025);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now + note.start);
    osc.stop(now + note.start + note.duration + 0.02);
  }
}

export function playVictoryChime(enabled: boolean): void {
  if (!enabled) return;
  // Soft emerald triad: C5 -> E5 -> G5
  playToneSequence([
    { freq: 523.25, start: 0, duration: 0.22, gain: 0.08 },
    { freq: 659.25, start: 0.11, duration: 0.24, gain: 0.08 },
    { freq: 783.99, start: 0.22, duration: 0.36, gain: 0.09 },
  ]);
}

export function playTimerDoneChime(enabled: boolean): void {
  if (!enabled) return;
  // Gentle 4-note end-of-session bell: G5 -> E5 -> G5 -> C6
  playToneSequence([
    { freq: 783.99, start: 0, duration: 0.28, gain: 0.07 },
    { freq: 659.25, start: 0.22, duration: 0.28, gain: 0.07 },
    { freq: 783.99, start: 0.44, duration: 0.28, gain: 0.07 },
    { freq: 1046.5, start: 0.66, duration: 0.55, gain: 0.08 },
  ]);
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakFrench(text: string, onEnd?: () => void): boolean {
  if (!isSpeechSupported() || !text.trim()) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.lang = 'fr-FR';
  utterance.rate = 0.96;
  utterance.pitch = 1.02;

  const voices = window.speechSynthesis.getVoices();
  const frVoice = voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
  if (frVoice) {
    utterance.voice = frVoice;
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export async function hashPinSha256(pin: string): Promise<string> {
  const salted = `cyberaventure-pin-v1:${pin}`;
  const bytes = new TextEncoder().encode(salted);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
