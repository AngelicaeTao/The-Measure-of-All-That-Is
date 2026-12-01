const MUTE_KEY = 'wanshu:sfx:v1';

let context: AudioContext | null = null;
let muted =
  typeof window !== 'undefined' && window.localStorage.getItem(MUTE_KEY) === 'off';

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function noiseBurst(
  duration: number,
  frequency: number,
  gainValue: number,
  type: BiquadFilterType = 'bandpass',
) {
  const ctx = getContext();
  if (!ctx || muted) return;

  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / length);
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = 0.8;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + duration,
  );

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

function thud(frequency: number, duration: number, gainValue: number) {
  const ctx = getContext();
  if (!ctx || muted) return;

  const oscillator = ctx.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    frequency * 0.55,
    ctx.currentTime + duration,
  );

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + duration);
}

export function playSealCrack() {
  noiseBurst(0.18, 2100, 0.16, 'highpass');
  thud(150, 0.22, 0.12);
}

export function playPaper() {
  noiseBurst(0.28, 1200, 0.08, 'bandpass');
}

export function playStamp() {
  thud(92, 0.24, 0.16);
  noiseBurst(0.08, 1800, 0.05, 'highpass');
}

export function isSfxMuted(): boolean {
  return muted;
}

export function toggleSfxMuted(): boolean {
  muted = !muted;
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(MUTE_KEY, muted ? 'off' : 'on');
  }
  return muted;
}
