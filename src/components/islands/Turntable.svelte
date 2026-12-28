<script lang="ts">
  import { onMount } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';
  import { projectPath, type Locale } from '@/i18n/routes';
  import type { Dictionary } from '@/i18n/ui';
  import { currentQuality, onQualityChange } from '@/lib/device';
  import { onTick } from '@/lib/ticker';
  import {
    activeDisc,
    neighbour,
    playing,
    putDisc,
    removeDisc,
    sound,
    toggleSound,
    changeVolume,
    volume,
    type Disc,
  } from '@/stores/player';

  interface Props {
    locale: Locale;
    discs: Disc[];
    labels: Dictionary['player'];
  }
  let { locale, discs, labels }: Props = $props();

  const disc = $derived(discs.find((d) => d.slug === $activeDisc));
  let platter = $state<SVGGElement>();
  let canSpin = $state(false);
  let angle = 0;

  onMount(() => {
    const update = () => (canSpin = currentQuality() !== 'static');
    update();
    const stop = onQualityChange(update);
    // Elegir un proyecto también pone su disco.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLElement>('[data-disc]');
      if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey)
        putDisc(link.dataset['disc']!);
    };
    document.addEventListener('click', onClick, true);
    return () => {
      stop();
      document.removeEventListener('click', onClick, true);
    };
  });

  // El giro usa JavaScript: las animaciones CSS se reinician al cambiar de página.
  $effect(() => {
    if (!platter || !$playing || !canSpin) return;
    const target = platter;
    return onTick((delta) => {
      angle = (angle + delta * 200) % 360; // 33⅓ rpm
      target.setAttribute('transform', `rotate(${angle.toFixed(1)} 32 32)`);
    }, 30);
  });

  function step(direction: 1 | -1) {
    const next = neighbour(discs, $activeDisc, direction);
    if (next) putDisc(next.slug);
  }
</script>

{#snippet icon(path: string)}
  <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true">
    <path d={path} />
  </svg>
{/snippet}

<section aria-label={labels.label} data-turntable={disc ? 'on' : 'off'}>
  {#if disc}
    <div
      transition:fly={{ y: 120, duration: canSpin ? 450 : 0, easing: cubicOut }}
      class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-raised pb-[env(safe-area-inset-bottom)] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-96 sm:rounded-xl sm:border sm:pb-0 sm:shadow-xl"
    >
      <div class="flex items-center gap-3 px-3 py-2">
        <svg viewBox="0 0 76 64" class="h-14 shrink-0" aria-hidden="true">
          <g bind:this={platter} data-platter>
            <circle cx="32" cy="32" r="30" fill="#17141a" />
            <g fill="none" stroke="#4a4350">
              <circle cx="32" cy="32" r="26" /><circle cx="32" cy="32" r="21" /><circle
                cx="32"
                cy="32"
                r="16"
              />
            </g>
            <circle cx="32" cy="32" r="11" fill="var(--accent)" />
            <path
              d="M32 24a8 8 0 0 1 8 8"
              fill="none"
              stroke="var(--on-accent)"
              stroke-width="2.5"
            />
            <circle cx="32" cy="32" r="1.8" fill="#17141a" />
          </g>
          <g
            class="transition-transform duration-500"
            style:transform-origin="70px 8px"
            style:transform={$playing ? 'rotate(0deg)' : 'rotate(-24deg)'}
          >
            <path
              d="M70 8 67 36 52 46"
              fill="none"
              stroke="var(--text)"
              stroke-width="3"
              stroke-linejoin="round"
            />
            <circle cx="70" cy="8" r="5" fill="var(--text)" />
          </g>
        </svg>
        <div class="min-w-0 flex-1">
          <a
            href={projectPath(locale, disc.slug)}
            class="block truncate py-1 font-semibold hover:text-accent"
          >
            {disc.title}
          </a>
          <div class="-ml-3 flex text-text">
            <button type="button" class="tap" aria-label={labels.previous} onclick={() => step(-1)}>
              {@render icon('M6 5h2.5v14H6zM19 5v14L9.5 12z')}
            </button>
            <button
              type="button"
              class="tap"
              aria-label={$playing ? labels.pause : labels.play}
              onclick={() => playing.set(!$playing)}
            >
              {@render icon($playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4.5v15L20 12z')}
            </button>
            <button type="button" class="tap" aria-label={labels.next} onclick={() => step(1)}>
              {@render icon('M15.500 5H18v14h-2.500zM5 5v14l9.500-7z')}
            </button>
            <button
              type="button"
              class="tap"
              aria-label={$sound ? labels.soundOff : labels.soundOn}
              onclick={toggleSound}
            >
              {@render icon(
                $sound
                  ? 'M4 9v6h4l5 4.500v-15L8 9zM15.500 8.500v7a4 4 0 0 0 0-7z'
                  : 'M4 9v6h4l5 4.500v-15L8 9zM15 9.700 16.200 8.500 18.500 10.800 20.800 8.500 22 9.700 19.700 12 22 14.300 20.800 15.500 18.500 13.200 16.200 15.500 15 14.300 17.300 12z',
              )}
            </button>
            <!-- En pantallas táctiles el volumen se controla con el propio teléfono. -->
            {#if $sound}
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={$volume}
                oninput={(event) => changeVolume(event.currentTarget.valueAsNumber)}
                aria-label={labels.volume}
                class="hidden w-20 self-center accent-accent pointer-fine:block"
              />
            {/if}
          </div>
        </div>
        <button
          type="button"
          class="tap self-start text-muted hover:text-text"
          aria-label={labels.close}
          onclick={removeDisc}
        >
          {@render icon(
            'M6.400 5 12 10.600 17.600 5 19 6.400 13.400 12 19 17.600 17.600 19 12 13.400 6.400 19 5 17.600 10.600 12 5 6.400z',
          )}
        </button>
      </div>
    </div>
  {/if}
</section>
