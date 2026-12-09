import { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { isSpeechSupported, speakFrench, stopSpeaking } from '../utils/kidAudio';

interface ReadAloudButtonProps {
  text: string;
  label?: string;
  compact?: boolean;
}

export function ReadAloudButton({
  text,
  label = 'Écouter',
  compact = false,
}: ReadAloudButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSupported();

  useEffect(() => {
    return () => {
      if (speaking) {
        stopSpeaking();
      }
    };
  }, [speaking]);

  if (!supported) return null;

  const handleToggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const ok = speakFrench(text, () => setSpeaking(false));
    if (!ok) setSpeaking(false);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={speaking}
      aria-label={speaking ? 'Arrêter la lecture audio' : `${label} à voix haute`}
      className={`inline-flex items-center gap-1.5 font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
      } ${
        speaking
          ? 'bg-[#168061] border-[#168061] text-white'
          : 'bg-[#F3F7F5] border-[#DCE8E2] text-[#0F5C45] hover:bg-[#E6F4EE]'
      }`}
    >
      {speaking ? (
        <>
          <Square className="w-3 h-3 fill-current" aria-hidden="true" />
          <span>Stop</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
