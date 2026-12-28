/**
 * Sonido del tocadiscos: crepitar de vinilo y melodía del disco puesto. Vive fuera del DOM,
 * así que sobrevive a la navegación. La melodía se descarga y genera al empezar a sonar.
 */
interface Deck {
  context: AudioContext;
  /** Volumen elegido por el visitante. */
  volume: GainNode;
  /** Entrada y salida gradual al encender, pausar u ocultar la pestaña. */
  fade: GainNode;
  analyser: AnalyserNode;
  crackle: AudioBufferSourceNode;
}
interface Track {
  slug: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
}

const CROSSFADE = 1.6;

let deck: Deck | undefined;
let track: Track | undefined;
let level = 0.6;
let rate = 1;
let wanted: { on: boolean; slug: string | null } = { on: false, slug: null };

function createNoise(ctx: AudioContext): AudioBuffer {
  const seconds = 5;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() - 0.5) * 0.012;
  for (let pop = 0; pop < seconds * 9; pop++) {
    const start = Math.floor(Math.random() * (data.length - 400));
    const strength = 0.05 + Math.random() ** 4 * 0.5;
    for (let i = 0; i < 300; i++) {
      data[start + i]! += (Math.random() - 0.5) * strength * Math.exp(-i / 40);
    }
  }
  return buffer;
}

function createDeck(): Deck {
  const context = new AudioContext();
  const [volume, fade, analyser] = [
    context.createGain(),
    context.createGain(),
    context.createAnalyser(),
  ];
  volume.gain.value = level;
  fade.gain.value = 0;
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.75;
  // El analizador va antes del volumen: el ecualizador se mueve igual aunque esté bajo.
  fade.connect(analyser);
  fade.connect(volume).connect(context.destination);

  const crackle = context.createBufferSource();
  crackle.buffer = createNoise(context);
  crackle.loop = true;
  const soft = context.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 5200;
  const quiet = context.createGain();
  quiet.gain.value = 0.35;
  crackle.connect(soft).connect(quiet).connect(fade);
  crackle.start();
  return { context, volume, fade, analyser, crackle };
}

function dropTrack({ context }: Deck) {
  if (!track) return;
  track.gain.gain.cancelScheduledValues(context.currentTime);
  track.gain.gain.setTargetAtTime(0, context.currentTime, CROSSFADE / 4);
  track.source.stop(context.currentTime + CROSSFADE * 1.5);
  track = undefined;
}

async function changeTrack(player: Deck, slug: string | null) {
  if (track?.slug === slug) return;
  dropTrack(player);
  if (!slug) return;
  const { loadTrack } = await import('./music');
  const buffer = await loadTrack(slug);
  // Mientras se generaba pudo cambiar el disco o pedirse otra vez el mismo.
  if (!buffer || wanted.slug !== slug || track) return;
  const { context, fade } = player;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.playbackRate.value = rate;
  const gain = context.createGain();
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(1, context.currentTime, CROSSFADE / 3);
  source.connect(gain).connect(fade);
  source.start();
  track = { slug, source, gain };
}

function apply() {
  const on = wanted.on && !document.hidden;
  if (!deck) {
    if (!on) return;
    deck = createDeck();
  }
  const player = deck;
  if (on) {
    void player.context.resume();
    changeTrack(player, wanted.slug).catch((error: unknown) => {
      // Sin melodía queda el crepitar: el fallo no afecta a la página.
      console.error('No se pudo generar la melodía', error);
    });
  }
  player.fade.gain.setTargetAtTime(on ? 1 : 0, player.context.currentTime, on ? 0.3 : 0.12);
  if (!on) {
    setTimeout(() => {
      if (!wanted.on || document.hidden) void player.context.suspend();
    }, 700);
  }
}

/** La primera llamada con `on` debe venir de un gesto del visitante. */
export function setSound(on: boolean, slug: string | null) {
  wanted = { on, slug };
  apply();
}

export function setVolume(value: number) {
  level = value;
  deck?.volume.gain.setTargetAtTime(value, deck.context.currentTime, 0.03);
}

/** Cambia el tono al rayar: 1 es la velocidad normal. */
export function setSoundRate(value: number) {
  rate = Math.min(4, Math.max(0.15, Math.abs(value)));
  if (!deck || !wanted.on) return;
  for (const source of [deck.crackle, track?.source]) {
    source?.playbackRate.setTargetAtTime(rate, deck.context.currentTime, 0.03);
  }
}

/** Clic mecánico de una tecla de grabadora. Solo suena si el visitante ya activó el sonido. */
export function playClick() {
  if (!deck || !wanted.on) return;
  const { context, fade } = deck;
  const osc = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(90, now + 0.05);
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(gain).connect(fade);
  osc.start(now);
  osc.stop(now + 0.1);
}

/** Slug de la melodía que suena, si hay alguna. */
export const currentTrack = () => (wanted.on ? track?.slug : undefined);

let spectrum: Uint8Array<ArrayBuffer> | undefined;

/** Energía de cada banda, de 0 a 1, o `undefined` si no suena ninguna melodía. */
export function readLevels(bands: number): number[] | undefined {
  if (!deck || !currentTrack() || deck.context.state !== 'running') return undefined;
  const { analyser, context } = deck;
  spectrum ??= new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(spectrum);
  // Bandas logarítmicas de 45 a 4000 Hz, como las oye el oído.
  const width = context.sampleRate / analyser.fftSize;
  return Array.from({ length: bands }, (_, band) => {
    const from = 45 * (4000 / 45) ** (band / bands);
    const bin = Math.min(spectrum!.length - 1, Math.max(1, Math.round(from / width)));
    const value = spectrum![bin]! / 255;
    return Math.max(0, (value - 0.25) * 1.45) * (0.8 + (band / bands) * 0.6);
  });
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', apply);
