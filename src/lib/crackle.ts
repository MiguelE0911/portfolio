/** Crepitar de vinilo sintetizado. Vive fuera del DOM, así que sobrevive a la navegación. */
let context: AudioContext | undefined;
let output: GainNode | undefined;
let source: AudioBufferSourceNode | undefined;
let wantsSound = false;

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

/** La primera llamada con `true` debe venir de un gesto del visitante. */
export function setCrackle(on: boolean) {
  if (!context) {
    if (!on) return;
    context = new AudioContext();
    output = context.createGain();
    output.gain.value = 0;
    source = context.createBufferSource();
    source.buffer = createNoise(context);
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 5200;
    source.connect(filter).connect(output).connect(context.destination);
    source.start();
  }
  wantsSound = on;
  if (on) void context.resume();
  output!.gain.setTargetAtTime(on ? 0.6 : 0, context.currentTime, 0.12);
  if (!on) setTimeout(() => !wantsSound && void context?.suspend(), 600);
}

/** Cambia el tono al rayar: 1 es la velocidad normal. No hace nada si no hay sonido. */
export function setCrackleRate(rate: number) {
  if (!source || !context || !wantsSound) return;
  const speed = Math.min(4, Math.max(0.15, Math.abs(rate)));
  source.playbackRate.setTargetAtTime(speed, context.currentTime, 0.03);
}
