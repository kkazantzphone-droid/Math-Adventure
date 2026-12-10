import { useEffect, useRef, useState } from 'react';
import type { PrototypeLocale } from '../../../presentation/localisation/locales';

const words = {
  'en-GB': ['Sound', 'Sound unavailable'],
  'el-GR': ['Ήχος', 'Ο ήχος δεν είναι διαθέσιμος'],
  'de-DE': ['Ton', 'Ton nicht verfügbar'],
} as const;
const motifs = {
  step: [247],
  pickup: [494, 659],
  launch: [330, 440, 554],
  finish: [392, 494, 587, 784],
} as const;

function playCue(audio: AudioContext, cue: keyof typeof motifs) {
  if (audio.state !== 'running') return;
  const duration = cue === 'step' ? 0.075 : 0.22;
  motifs[cue].forEach((frequency, index) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + 0.085 * index;
    oscillator.type = cue === 'step' ? 'sine' : 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(
      cue === 'step' ? 0.035 : 0.07,
      start + 0.012,
    );
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + duration);
  });
}

export function DesktopSound({ locale }: { readonly locale: PrototypeLocale }) {
  const context = useRef<AudioContext | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let previousStep = -1;
    function onCue(event: Event) {
      const audio = context.current;
      if (
        !audio ||
        !(event instanceof CustomEvent) ||
        typeof event.detail !== 'string' ||
        !Object.hasOwn(motifs, event.detail) ||
        document.hidden
      )
        return;
      const cue = event.detail as keyof typeof motifs;
      if (cue === 'step') {
        if (audio.currentTime - previousStep < 0.07) return;
        previousStep = audio.currentTime;
      }
      playCue(audio, cue);
    }
    document.addEventListener('galaxy-cue', onCue);
    return () => {
      document.removeEventListener('galaxy-cue', onCue);
      if (context.current) void context.current.close().catch(() => undefined);
      context.current = null;
    };
  }, []);

  async function toggle() {
    if (context.current) {
      const old = context.current;
      context.current = null;
      setEnabled(false);
      await old.close().catch(() => undefined);
      return;
    }
    try {
      const audio = new AudioContext();
      context.current = audio;
      await audio.resume();
      if (context.current !== audio) return;
      setEnabled(true);
      playCue(audio, 'pickup');
    } catch {
      if (context.current) void context.current.close().catch(() => undefined);
      context.current = null;
      setEnabled(false);
      setUnavailable(true);
    }
  }
  return (
    <button
      type="button"
      className="desktop-sound"
      data-desktop-sound=""
      aria-pressed={enabled}
      disabled={unavailable}
      onClick={() => void toggle()}
    >
      <span aria-hidden="true">{enabled ? '♫' : '♪'}</span>{' '}
      {words[locale][unavailable ? 1 : 0]}
    </button>
  );
}
