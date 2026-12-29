import { createRandom } from '@/lib/covers/shared';
import { durationOf, type Score } from './types';
import { voices } from './voices';

/** Basta para una mezcla sin agudos y ocupa la mitad que a 48 kHz. */
const SAMPLE_RATE = 24000;
/** Tiempo extra para las resonancias del final, que se suman al comienzo. */
const TAIL = 5;
/** Volumen medio y pico máximo: todas las pistas suenan igual de fuerte. */
const TARGET_RMS = 0.075;
const MAX_PEAK = 0.7;
/** Desde aquí los picos se redondean en vez de bajar el volumen de toda la pista. */
const KNEE = 0.45;

function soften(value: number): number {
  const size = Math.abs(value);
  if (size <= KNEE) return value;
  const room = MAX_PEAK - KNEE;
  return Math.sign(value) * (KNEE + room * Math.tanh((size - KNEE) / room));
}

function noiseBuffer(ctx: BaseAudioContext, seconds: number, seed: string) {
  const buffer = ctx.createBuffer(1, seconds * SAMPLE_RATE, SAMPLE_RATE);
  const random = createRandom(seed);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
  return buffer;
}

/** Sala sintética: ruido que se apaga y pierde agudos. */
function roomBuffer(ctx: BaseAudioContext, seconds: number) {
  const buffer = ctx.createBuffer(2, seconds * SAMPLE_RATE, SAMPLE_RATE);
  for (const channel of [0, 1]) {
    const random = createRandom(`sala-${channel}`);
    const data = buffer.getChannelData(channel);
    let smooth = 0;
    for (let i = 0; i < data.length; i++) {
      const age = i / data.length;
      smooth += (random() * 2 - 1 - smooth) * (0.55 - age * 0.45);
      data[i] = smooth * (1 - age) ** 2.6;
    }
  }
  return buffer;
}

/** Genera el bucle completo de una vez. Reproducirlo después casi no consume. */
export async function renderScore(score: Score): Promise<AudioBuffer> {
  const loop = Math.round(durationOf(score) * SAMPLE_RATE);
  const ctx = new OfflineAudioContext(2, loop + TAIL * SAMPLE_RATE, SAMPLE_RATE);
  const noise = noiseBuffer(ctx, 2, 'ruido');

  const master = ctx.createBiquadFilter();
  master.type = 'lowpass';
  master.frequency.value = score.brightness;
  master.Q.value = 0.4;
  master.connect(ctx.destination);
  const room = ctx.createConvolver();
  room.buffer = roomBuffer(ctx, 2.8);
  const send = ctx.createGain();
  send.gain.value = score.space;
  send.connect(room).connect(master);

  // Un solo nodo por posición: crear uno por nota multiplica el tiempo de generación.
  const positions = new Map<number, StereoPannerNode>();
  const position = (value: number) => {
    let pan = positions.get(value);
    if (!pan) {
      pan = ctx.createStereoPanner();
      pan.pan.value = value;
      pan.connect(master);
      pan.connect(send);
      positions.set(value, pan);
    }
    return pan;
  };

  const beat = 60 / score.bpm;
  for (const note of score.notes) {
    voices[note.voice]({
      ctx,
      out: position(note.pan ?? 0),
      noise,
      pitch: note.pitch,
      start: note.beat * beat,
      length: note.length * beat,
      velocity: note.velocity,
    });
  }

  const raw = await ctx.startRendering();
  const result = new AudioBuffer({ numberOfChannels: 2, length: loop, sampleRate: SAMPLE_RATE });
  const channels = [0, 1].map((channel) => {
    const source = raw.getChannelData(channel);
    const data = result.getChannelData(channel);
    data.set(source.subarray(0, loop));
    // Lo que resuena tras el final se suma al principio: el bucle se une sin cortes.
    for (let i = loop; i < source.length; i++) data[i - loop]! += source[i]!;
    return data;
  });

  let energy = 0;
  for (const data of channels) for (const value of data) energy += value * value;
  const gain = TARGET_RMS / (Math.sqrt(energy / (loop * 2)) || 1);
  for (const data of channels) {
    for (let i = 0; i < loop; i++) data[i] = soften(data[i]! * gain);
  }
  return result;
}
