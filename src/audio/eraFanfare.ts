let sharedContext: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedContext) sharedContext = new Ctor();
  return sharedContext;
}

/**
 * 青铜时代转场音效：低频鼓点 + 铜钟泛音 + 上升噪声。
 * 必须在用户点击的同步调用栈中触发，浏览器才允许播放。
 */
export function playEraFanfare(): void {
  const ctx = getContext();
  if (!ctx) return;
  void ctx.resume();

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.22, now + 0.12);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
  master.connect(ctx.destination);

  // 低频鼓点
  const drum = ctx.createOscillator();
  const drumGain = ctx.createGain();
  drum.type = 'sine';
  drum.frequency.setValueAtTime(72, now);
  drum.frequency.exponentialRampToValueAtTime(42, now + 0.8);
  drumGain.gain.setValueAtTime(0.0001, now);
  drumGain.gain.exponentialRampToValueAtTime(0.9, now + 0.03);
  drumGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
  drum.connect(drumGain).connect(master);
  drum.start(now);
  drum.stop(now + 1.2);

  // 铜钟泛音
  [196, 294, 392, 587, 784].forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    osc.type = index % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(frequency, now + 0.05 * index);
    osc.detune.setValueAtTime(index * 3 - 6, now);
    pan.pan.value = index % 2 === 0 ? -0.35 : 0.35;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16 / (index + 1), now + 0.08 + index * 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8 + index * 0.2);
    osc.connect(gain).connect(pan).connect(master);
    osc.start(now);
    osc.stop(now + 3.2 + index * 0.2);
  });

  // 上升噪声
  const length = Math.floor(ctx.sampleRate * 2.4);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (i / length) ** 1.5;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.4;
  filter.frequency.setValueAtTime(300, now);
  filter.frequency.exponentialRampToValueAtTime(3200, now + 2.2);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.12, now + 0.6);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
  noise.connect(filter).connect(noiseGain).connect(master);
  noise.start(now);
  noise.stop(now + 2.5);
}
