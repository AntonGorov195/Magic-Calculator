export type TrackType = 'neutral' | 'upbeat' | 'pensive' | 'energetic' | 'tense' | 'none';

export class AudioManager {
  private ctx: AudioContext;
  private currentOscillators: OscillatorNode[] = [];
  private currentGain: GainNode | null = null;
  private musicVolume: number = 0; // Default to 0 as per spec

  constructor() {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
  }

  public setVolume(volume: number) {
    this.musicVolume = volume;
    if (this.currentGain) {
      // Smooth transition for volume changes
      this.currentGain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.1);
    }
  }

  public async ensureContext() {
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  public playClick() {
    this.ensureContext();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    // Magical chime sound: High pitch, slight drop, bell-like envelope
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.3);

    // Add some harmonics for "sparkle"
    const harmonic = this.ctx.createOscillator();
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(2400, this.ctx.currentTime);
    
    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    harmonicGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(this.ctx.destination);
    gain.connect(this.ctx.destination);

    osc.start();
    harmonic.start();
    osc.stop(this.ctx.currentTime + 0.5);
    harmonic.stop(this.ctx.currentTime + 0.5);
  }

  public playTrack(type: TrackType) {
    this.ensureContext();
    
    // Crossfade logic: Fade out current, fade in new
    this.stopCurrent();

    if (type === 'none') return;

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    // Ramp up to the current set volume
    masterGain.gain.linearRampToValueAtTime(this.musicVolume, this.ctx.currentTime + 2.0); 
    masterGain.connect(this.ctx.destination);
    this.currentGain = masterGain;

    const createOsc = (freq: number, type: OscillatorType, detune = 0, gainVal = 0.2) => {
        const osc = this.ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        osc.detune.value = detune;
        
        const localGain = this.ctx.createGain();
        localGain.gain.value = gainVal;

        osc.connect(localGain);
        localGain.connect(masterGain);
        osc.start();
        this.currentOscillators.push(osc);
        return { osc, localGain };
    };

    switch (type) {
        case 'neutral':
            // Ethereal/Mystical (Void)
            // Low deep drone + high shimmer
            createOsc(55.00, 'sine', 0, 0.4); // A1
            createOsc(110.00, 'sine', 2, 0.2); // A2 detuned
            // High airy note
            createOsc(880.00, 'triangle', 0, 0.02); 
            break;
            
        case 'upbeat': // Addition (+) - Earth (Green)
            // Grounded, Major, Stable. C Major.
            createOsc(130.81, 'triangle', 0, 0.3); // C3
            createOsc(164.81, 'sine', 0, 0.2);     // E3
            createOsc(196.00, 'sine', 0, 0.2);     // G3
            // Rhythmic element: Low thrum
            const earthLfo = this.ctx.createOscillator();
            earthLfo.frequency.value = 2; // Slow pulse
            // (Simulated logic for LFO - kept simple for this implementation)
            break;

        case 'pensive': // Subtraction (-) - Water (Blue)
            // Fluid, Minor, Flowing. A Minor.
            createOsc(220.00, 'sine', 0, 0.3); // A3
            createOsc(261.63, 'sine', -2, 0.2); // C4 slightly flat for "underwater" feel
            createOsc(329.63, 'sine', 2, 0.1);  // E4 slightly sharp
            // Deep flow
            createOsc(55.00, 'sine', 0, 0.5);
            break;

        case 'energetic': // Multiplication (x) - Fire (Red)
            // Intense, Sawtooth, Ritualistic. 
            // Dissonant or Power chords.
            createOsc(146.83, 'sawtooth', 0, 0.15); // D3
            createOsc(220.00, 'square', 5, 0.1);    // A3
            createOsc(293.66, 'sawtooth', -5, 0.1); // D4
            // Fire crackle simulation (high freq noise not easily done without buffer, using detuned highs)
            createOsc(880.00, 'sawtooth', 15, 0.02); 
            break;

        case 'tense': // Division (÷) - Air (Light Blue/White)
            // High pitch, thin, separating.
            // High Sine waves
            createOsc(523.25, 'sine', 0, 0.2); // C5
            createOsc(783.99, 'sine', 0, 0.15); // G5
            createOsc(1046.50, 'triangle', 4, 0.05); // C6 shimmering
            // Wind whoosh feel (low freq sine at high gain clipping? No, just keep it thin)
            break;
    }
  }

  private stopCurrent() {
    if (this.currentGain) {
        const gain = this.currentGain;
        // Fade out
        gain.gain.cancelScheduledValues(this.ctx.currentTime);
        gain.gain.setValueAtTime(gain.gain.value, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5); // Slower fade for magic feel
        
        setTimeout(() => {
            gain.disconnect();
        }, 1600);
    }

    const oldOscs = [...this.currentOscillators];
    // Stop oscillators after fade out
    oldOscs.forEach(node => {
        try {
            node.stop(this.ctx.currentTime + 1.6);
            setTimeout(() => node.disconnect(), 1700);
        } catch(e) {
            // Ignore
        }
    });
    this.currentOscillators = [];
    this.currentGain = null;
  }
}
