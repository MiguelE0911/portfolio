import type { VoiceName } from './types';

/** Un golpe o una nota ya situada en segundos. */
interface Hit {
  ctx: BaseAudioContext;
  out: AudioNode;
  pitch: number;
  start: number;
  length: number;
  velocity: number;
  noise: AudioBuffer;
}

const hertz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12);

/** Envolvente suave: sube, se sostiene y cae sin chasquidos. */
function envelope(hit: Hit, attack: number, release: number, level = 1): GainNode {
  const { ctx, out, start, length, velocity } = hit;
  const gain = ctx.createGain();
  const peak = velocity * level;
  const end = start + Math.max(length, attack);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(peak, start + attack);
  gain.gain.setValueAtTime(peak, end);
  gain.gain.linearRampToValueAtTime(0, end + release);
  gain.connect(out);
  return gain;
}

/** Ataque inmediato y caída exponencial, como algo que se golpea. */
function strike(hit: Hit, decay: number, level = 1): GainNode {
  const { ctx, out, start, velocity } = hit;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(velocity * level, start + 0.004);
  gain.gain.setTargetAtTime(0, start + 0.004, decay / 4);
  gain.connect(out);
  return gain;
}

function tone(
  hit: Hit,
  type: OscillatorType,
  frequency: number,
  into: AudioNode,
  { until, detune = 0, level = 1 }: { until: number; detune?: number; level?: number },
): OscillatorNode {
  const osc = hit.ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = frequency;
  osc.detune.value = detune;
  if (level === 1) osc.connect(into);
  else {
    const gain = hit.ctx.createGain();
    gain.gain.value = level;
    osc.connect(gain).connect(into);
  }
  osc.start(hit.start);
  osc.stop(until);
  return osc;
}

function filter(hit: Hit, type: BiquadFilterType, frequency: number, into: AudioNode, q = 0.7) {
  const node = hit.ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  node.connect(into);
  return node;
}

/** Cuerda pulsada (Karplus-Strong). `damping` más bajo suena más opaco y corto. */
function string(hit: Hit, into: AudioNode, damping: number, softness: number) {
  const { ctx, start, length } = hit;
  const { sampleRate } = ctx;
  const period = sampleRate / hertz(hit.pitch);
  const size = Math.floor(period);
  const seconds = Math.min(5, length + 1.2);
  const buffer = ctx.createBuffer(1, Math.ceil(seconds * sampleRate), sampleRate);
  const data = buffer.getChannelData(0);
  const pluck = hit.noise.getChannelData(0);
  let smooth = 0;
  for (let i = 0; i < size; i++) {
    smooth += (pluck[(hit.pitch * 997 + i) % pluck.length]! - smooth) * softness;
    data[i] = smooth;
  }
  // Todas las notas parten con la misma energía, sea cual sea el ruido inicial.
  const energy = Math.sqrt(data.subarray(0, size).reduce((sum, v) => sum + v * v, 0) / size);
  for (let i = 0; i < size; i++) data[i]! /= energy;
  for (let i = size + 1; i < data.length; i++) {
    data[i] = damping * 0.5 * (data[i - size]! + data[i - size - 1]!);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  // Corrige la afinación que se pierde al usar un retardo entero.
  source.playbackRate.value = (size + 0.5) / period;
  source.connect(into);
  source.start(start);
}

function noiseBurst(hit: Hit, into: AudioNode, seconds: number) {
  const source = hit.ctx.createBufferSource();
  source.buffer = hit.noise;
  source.connect(into);
  source.start(hit.start, (hit.start * 0.37) % 1, seconds);
}

/** Saturación suave para la guitarra difusa. */
const curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 512 - 1) * 4));

export const voices: Record<VoiceName, (hit: Hit) => void> = {
  organ(hit) {
    const gain = envelope(hit, 1.2, 1.6, 0.22);
    const until = hit.start + hit.length + 1.7;
    const f = hertz(hit.pitch);
    tone(hit, 'sine', f, gain, { until, detune: -4 });
    tone(hit, 'sine', f, gain, { until, detune: 5 });
    tone(hit, 'triangle', f * 2, gain, { until, detune: 2, level: 0.35 });
  },
  strings(hit) {
    const gain = envelope(hit, 1.4, 1.8, 0.24);
    const until = hit.start + hit.length + 1.9;
    const soft = filter(hit, 'lowpass', 1500, gain);
    for (const detune of [-9, 0, 8])
      tone(hit, 'sawtooth', hertz(hit.pitch), soft, { until, detune });
  },
  guitar(hit) {
    string(hit, envelope(hit, 0.003, 1, 0.8), 0.997, 0.45);
  },
  fuzz(hit) {
    const gain = envelope(hit, 1.6, 1.8, 0.2);
    const until = hit.start + hit.length + 1.9;
    const shaper = hit.ctx.createWaveShaper();
    shaper.curve = curve;
    shaper.connect(filter(hit, 'lowpass', 750, gain));
    for (const detune of [-7, 7])
      tone(hit, 'sawtooth', hertz(hit.pitch), shaper, { until, detune });
  },
  crunch(hit) {
    // Guitarra distorsionada con púa: ataque marcado, pero sin el filo agudo que cansa.
    const gain = envelope(hit, 0.012, 0.35, 0.21);
    const until = hit.start + hit.length + 0.5;
    const shaper = hit.ctx.createWaveShaper();
    shaper.curve = curve;
    const body = filter(hit, 'lowpass', 1300, gain);
    body.frequency.setValueAtTime(1500, hit.start);
    body.frequency.setTargetAtTime(700, hit.start, 0.4);
    shaper.connect(body);
    for (const detune of [-6, 6])
      tone(hit, 'sawtooth', hertz(hit.pitch), shaper, { until, detune });
  },
  bass(hit) {
    const gain = envelope(hit, 0.02, 0.25, 0.3);
    const until = hit.start + hit.length + 0.3;
    const soft = filter(hit, 'lowpass', 900, gain);
    tone(hit, 'triangle', hertz(hit.pitch), soft, { until, detune: -3 });
    tone(hit, 'triangle', hertz(hit.pitch), soft, { until, detune: 4, level: 0.6 });
  },
  arp(hit) {
    const gain = strike(hit, 0.9, 1.3);
    const until = hit.start + 1.6;
    const sweep = filter(hit, 'lowpass', 500, gain, 3);
    sweep.frequency.setValueAtTime(400 + hit.velocity * 3600, hit.start);
    sweep.frequency.setTargetAtTime(380, hit.start, 0.18);
    tone(hit, 'sawtooth', hertz(hit.pitch), sweep, { until, detune: -5, level: 0.7 });
    tone(hit, 'square', hertz(hit.pitch - 12), sweep, { until, detune: 4, level: 0.35 });
  },
  keys(hit) {
    // Piano eléctrico por FM: el brillo del martillo se apaga antes que la nota.
    const gain = envelope(hit, 0.006, 0.7, 0.42);
    const until = hit.start + hit.length + 0.8;
    const f = hertz(hit.pitch);
    const carrier = tone(hit, 'sine', f, gain, { until });
    const depth = hit.ctx.createGain();
    depth.gain.setValueAtTime(f * hit.velocity * 2.6, hit.start);
    depth.gain.setTargetAtTime(f * 0.12, hit.start, 0.28);
    depth.connect(carrier.frequency);
    tone(hit, 'sine', f, depth, { until });
  },
  bell(hit) {
    const gain = strike(hit, 3.2, 1);
    const until = hit.start + 4;
    const f = hertz(hit.pitch);
    tone(hit, 'sine', f, gain, { until });
    tone(hit, 'sine', f * 2.76, gain, { until, level: 0.16 });
  },
  kick(hit) {
    const osc = tone(hit, 'sine', 95, strike(hit, 0.32, 1.1), { until: hit.start + 0.5 });
    osc.frequency.setValueAtTime(95, hit.start);
    osc.frequency.exponentialRampToValueAtTime(46, hit.start + 0.1);
  },
  snare(hit) {
    noiseBurst(hit, filter(hit, 'bandpass', 1500, strike(hit, 0.26, 2.6)), 0.4);
    tone(hit, 'triangle', 185, strike(hit, 0.12, 0.5), { until: hit.start + 0.25 });
  },
  hat(hit) {
    noiseBurst(hit, filter(hit, 'highpass', 5200, strike(hit, 0.07, 3)), 0.12);
  },
};
