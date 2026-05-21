// Audio Manager using Web Audio API
export class AudioManager {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.sounds = {};
    this.muted = false;
    this.initialized = false;
  }

  /**
   * Initialize audio context
   */
  init() {
    if (this.initialized) return;

    try {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.context.createGain();
      this.masterGain.connect(this.context.destination);
      this.masterGain.gain.value = 0.5;
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  /**
   * Resume audio context (needed for autoplay policy)
   */
  resume() {
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  /**
   * Create synthesized sound
   */
  createSound(type) {
    if (!this.initialized) return null;

    const sounds = {
      jump: () => this.createJumpSound(),
      coin: () => this.createCoinSound(),
      diamond: () => this.createDiamondSound(),
      death: () => this.createDeathSound(),
      land: () => this.createLandSound(),
    };

    return sounds[type] ? sounds[type]() : null;
  }

  /**
   * Jump sound - whoosh effect
   */
  createJumpSound() {
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, this.context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.context.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.3, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.15);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(this.context.currentTime);
    osc.stop(this.context.currentTime + 0.15);
  }

  /**
   * Coin collect sound - bright chime
   */
  createCoinSound() {
    const frequencies = [880, 1100, 1320];
    
    frequencies.forEach((freq, i) => {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const startTime = this.context.currentTime + i * 0.05;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  }

  /**
   * Diamond collect sound - magical sparkle
   */
  createDiamondSound() {
    const frequencies = [1200, 1500, 1800, 2100];
    
    frequencies.forEach((freq, i) => {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const startTime = this.context.currentTime + i * 0.03;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(startTime);
      osc.stop(startTime + 0.4);
    });
  }

  /**
   * Death sound - impact
   */
  createDeathSound() {
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, this.context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, this.context.currentTime + 0.3);
    
    gain.gain.setValueAtTime(0.3, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.3);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(this.context.currentTime);
    osc.stop(this.context.currentTime + 0.3);
  }

  /**
   * Land sound - thud
   */
  createLandSound() {
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(100, this.context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, this.context.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.2, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(this.context.currentTime);
    osc.stop(this.context.currentTime + 0.1);
  }

  /**
   * Play a sound by type
   */
  play(type) {
    if (this.muted || !this.initialized) return;
    this.resume();
    
    const sound = this.createSound(type);
  }

  /**
   * Set master volume
   */
  setVolume(value) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, value));
    }
  }

  /**
   * Toggle mute
   */
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /**
   * Check if muted
   */
  isMuted() {
    return this.muted;
  }

  /**
   * Dispose audio context
   */
  dispose() {
    if (this.context) {
      this.context.close();
      this.context = null;
    }
    this.initialized = false;
  }
}