import { useEffect, useRef } from 'react';
import { useExperienceStore } from '@/state/useExperienceStore';

export function AudioToggle() {
  const context = useRef<AudioContext | null>(null);
  const enabled = useExperienceStore(s => s.audioEnabled);
  const setEnabled = useExperienceStore(s => s.setAudioEnabled);
  useEffect(() => () => { void context.current?.close(); context.current = null; setEnabled(false); }, [setEnabled]);
  async function toggle() {
    if (context.current) {
      const previous = context.current;
      context.current = null;
      setEnabled(false);
      await previous.close();
      return;
    }
    const ctx = new AudioContext();
    context.current = ctx;
    try {
      await ctx.resume();
      if (context.current !== ctx) return;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.021, ctx.currentTime + 1.1);
      gain.connect(ctx.destination);
      for (const hz of [65.41, 98, 130.93]) {
        const oscillator = ctx.createOscillator();
        oscillator.frequency.value = hz;
        oscillator.connect(gain);
        oscillator.start();
      }
      setEnabled(true);
    } catch {
      if (context.current === ctx) { context.current = null; await ctx.close(); }
    }
  }
  return <button onClick={toggle} aria-pressed={enabled} className="audio-toggle"><i aria-hidden="true">≋</i> Sound {enabled ? 'on' : 'off'}</button>;
}
