import { isSfxMuted } from '../lib/sfx';

type AudioCtor = typeof AudioContext;

function getAudioCtor(): AudioCtor | null {
  if (typeof window === 'undefined') return null;
  const holder = window as unknown as {
    AudioContext?: AudioCtor;
    webkitAudioContext?: AudioCtor;
  };
  return holder.AudioContext ?? holder.webkitAudioContext ?? null;
}

/** 时代更迭的铜钟与鼓点，全部由 Web Audio 合成，不依赖音频文件。 */
export function playEraFanfare(): void {
  if (isSfxMuted()) return;
  const Ctor = getAudioCtor();
  if (!Ctor) return;

  let ctx: AudioContext;
  try {
    ctx = new Ctor();
  } catch {
    return;
  }

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = 0.55;
  master.connect(ctx.destination);

  // 低频鼓点：三次渐强的心跳。
  [0, 0.52, 1.04].forEach((offset, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(72 - index * 8, now + offset);
    osc.frequency.exponentialRampToValueAtTime(38, now + offset + 0.34);
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.5, now + offset + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.5);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now + offset);
    osc.stop(now + offset + 0.55);
  });

  // 铜钟：基频与泛音叠加，尾部留长余响。
  [196, 293.66, 392, 587.33, 784].forEach((freq, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = index % 2 === 0 ? 'triangle' : 'sine';
    osc.frequency.value = freq;
    const start = now + 0.9 + index * 0.02;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16 / (index + 1), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.6);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + 2.7);
  });

  // 上升的噪声气流，像尘封被掀开。
  const bufferSize = Math.floor(ctx.sampleRate * 1.8);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.exponentialRampToValueAtTime(2400, now + 1.5);
  filter.Q.value = 1.1;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.12, now + 0.5);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(master);
  noise.start(now);
  noise.stop(now + 2.5);

  window.setTimeout(() => {
    void ctx.close();
  }, 4200);
}
