// Web Audio API Synthesizer for high-fidelity notification alerts

export interface SoundConfig {
  id: string;
  name: string;
  description: string;
}

export const SOUND_LIBRARY: SoundConfig[] = [
  { id: 'chime', name: 'Ambient Chime', description: 'Soft, modern dual-frequency synth bell' },
  { id: 'bleep', name: 'Retro Bleep', description: 'Classic short retro-arcade style alert' },
  { id: 'digital', name: 'Digital Alert', description: 'Sharp, double-pulse electronic notification' },
  { id: 'sparkle', name: 'Magic Sparkle', description: 'Cascading arpeggiated melodic highlight' },
  { id: 'success', name: 'Competitor Win', description: 'Ascending high-contrast success chord' },
  { id: 'cosmic', name: 'Cosmic Bell', description: 'Deep, ambient resonant space-age toll' }
];

export function playNotificationSound(soundId: string) {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    
    // Safety check to ensure audio context resumed (especially on browsers requiring user-interaction first)
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    switch (soundId) {
      case 'bleep': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now); // A5
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.12);
        
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }
      case 'digital': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'square';
        osc.frequency.setValueAtTime(950, now);
        
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.setValueAtTime(0.005, now + 0.05);
        gain.gain.setValueAtTime(0.05, now + 0.08);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.16);
        
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }
      case 'sparkle': {
        const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        freqs.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + index * 0.04);
          
          gain.gain.setValueAtTime(0.06, now + index * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.04 + 0.2);
          
          osc.start(now + index * 0.04);
          osc.stop(now + index * 0.04 + 0.22);
        });
        break;
      }
      case 'success': {
        const chord = [329.63, 392.00, 523.25, 659.25]; // E4, G4, C5, E5
        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.3);
          
          gain.gain.setValueAtTime(0.04, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          
          osc.start(now);
          osc.stop(now + 0.38);
        });
        break;
      }
      case 'cosmic': {
        const osc = ctx.createOscillator();
        const subOsc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        subOsc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now); // A3
        osc.frequency.linearRampToValueAtTime(110, now + 1.2);
        
        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime(110, now);
        
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        
        osc.start(now);
        subOsc.start(now);
        osc.stop(now + 1.25);
        subOsc.stop(now + 1.25);
        break;
      }
      case 'chime':
      default: {
        // Dual chime chime frequencies
        const freqs = [830, 1660];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          
          gain.gain.setValueAtTime(idx === 0 ? 0.08 : 0.02, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
          
          osc.start(now);
          osc.stop(now + 0.45);
        });
        break;
      }
    }
  } catch (error) {
    console.error('Audio synthesizer error:', error);
  }
}
