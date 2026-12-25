<script lang="ts">
  import { onDestroy } from 'svelte';
  import { Canvas } from '@threlte/core';
  import { WebGLRenderer } from 'three';
  import Scene, { type SceneProps } from './Scene.svelte';

  let props: SceneProps = $props();
  let renderer: WebGLRenderer | undefined;

  function createRenderer(canvas: HTMLCanvasElement) {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: props.quality === 'full',
      powerPreference: 'low-power',
    });
    return renderer;
  }

  onDestroy(() => {
    renderer?.dispose();
    renderer?.forceContextLoss();
  });
</script>

<div class="absolute inset-0" aria-hidden="true">
  <Canvas {createRenderer} dpr={[1, props.quality === 'full' ? 2 : 1.25]} shadows={false}>
    <Scene {...props} />
  </Canvas>
</div>
