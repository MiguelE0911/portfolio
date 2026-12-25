<script lang="ts" module>
  export interface SceneProps {
    host: HTMLElement;
    quality: 'light' | 'full';
    running: boolean;
    colors: { label: string; ink: string };
  }
</script>

<script lang="ts">
  import { T, useThrelte } from '@threlte/core';
  import { onTick } from '@/lib/ticker';

  let { host, quality, running, colors }: SceneProps = $props();
  const { invalidate } = useThrelte();

  const IDLE_SPEED = 0.6;
  const GROOVES = [0.62, 0.78, 0.94, 1.1, 1.26, 1.42];

  let spin = $state(0);
  let tilt = $state(0);
  let velocity = 0;
  let drag: { id: number; x: number } | undefined;
  let stop: (() => void) | undefined;

  const cruise = $derived(quality === 'full' ? IDLE_SPEED : 0);

  // En calidad ligera el reloj se apaga cuando el disco se detiene.
  function start() {
    if (!running) return;
    stop ??= onTick((delta) => {
      if (!drag) {
        velocity += (cruise - velocity) * Math.min(1, delta * 1.8);
        spin += velocity * delta;
        tilt += (0 - tilt) * Math.min(1, delta * 3);
      }
      invalidate();
      if (!cruise && !drag && Math.abs(velocity) < 0.01 && Math.abs(tilt) < 0.005) halt();
    });
  }
  function halt() {
    stop?.();
    stop = undefined;
  }

  $effect(() => {
    if (running) start();
    else halt();
    return halt;
  });

  $effect(() => {
    void colors;
    invalidate();
  });

  $effect(() => {
    const down = (event: PointerEvent) => {
      drag = { id: event.pointerId, x: event.clientX };
      host.setPointerCapture(event.pointerId);
      start();
    };
    const move = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      const turn = ((event.clientX - drag.x) / host.clientWidth) * 5;
      drag.x = event.clientX;
      spin += turn;
      velocity = Math.max(-12, Math.min(12, turn * 40));
      tilt = Math.max(-0.35, Math.min(0.35, tilt + turn * 0.12));
    };
    const up = () => (drag = undefined);
    host.addEventListener('pointerdown', down);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', up);
    return () => {
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', up);
      host.removeEventListener('pointercancel', up);
    };
  });
</script>

<T.PerspectiveCamera
  makeDefault
  position={[0, 3.9, 3.5]}
  fov={36}
  oncreate={(ref) => ref.lookAt(0, 0, 0.12)}
/>
<T.AmbientLight intensity={1.2} />
<T.DirectionalLight position={[3, 4, 2]} intensity={3} />
<T.DirectionalLight position={[-4, 2, -2]} intensity={1.6} color={colors.label} />

<T.Group rotation={[0, 0, tilt]}>
  <T.Group rotation={[0, spin, 0]}>
    <T.Mesh>
      <T.CylinderGeometry args={[1.6, 1.6, 0.05, 96]} />
      <T.MeshStandardMaterial color="#17141a" roughness={0.38} metalness={0.35} />
    </T.Mesh>
    {#each GROOVES as radius (radius)}
      <T.Mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <T.RingGeometry args={[radius, radius + 0.012, 96]} />
        <T.MeshStandardMaterial color="#4a4350" roughness={0.3} metalness={0.6} />
      </T.Mesh>
    {/each}
    <T.Mesh position={[0, 0.004, 0]}>
      <T.CylinderGeometry args={[0.52, 0.52, 0.052, 64]} />
      <T.MeshStandardMaterial color={colors.label} roughness={0.8} />
    </T.Mesh>
    <!-- Marca impresa: hace visible el giro. -->
    <T.Mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <T.RingGeometry args={[0.2, 0.42, 48, 1, 0, Math.PI * 0.8]} />
      <T.MeshStandardMaterial color={colors.ink} roughness={0.8} />
    </T.Mesh>
    <T.Mesh position={[0, 0.033, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <T.CircleGeometry args={[0.045, 24]} />
      <T.MeshStandardMaterial color="#17141a" />
    </T.Mesh>
  </T.Group>
</T.Group>
