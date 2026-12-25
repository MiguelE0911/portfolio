<script lang="ts">
  import { VINYLS } from '@/config/themes';
  import type { Locale } from '@/i18n/routes';
  import type { Dictionary } from '@/i18n/ui';
  import { MODES, QUALITIES } from '@/lib/preferences';
  import { mode, quality, setMode, setQuality, setVinyl, vinyl } from '@/stores/preferences';

  let { locale, labels }: { locale: Locale; labels: Dictionary['settings'] } = $props();
  let open = $state(false);
  let root: HTMLElement;
  let trigger: HTMLButtonElement;

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return;
    open = false;
    trigger.focus();
  }
</script>

<svelte:window
  onkeydown={onKeydown}
  onpointerdown={(event) => {
    if (open && !root.contains(event.target as Node)) open = false;
  }}
/>

{#snippet choices(
  legend: string,
  name: string,
  options: { value: string; label: string }[],
  selected: string,
  onselect: (value: string) => void,
)}
  <fieldset class="mt-5">
    <legend class="text-sm font-semibold">{legend}</legend>
    <div class="mt-2 flex flex-wrap gap-1.5">
      {#each options as option (option.value)}
        <label
          class="tap cursor-pointer rounded-full border-[1.5px] border-line px-3 text-sm has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            {name}
            value={option.value}
            checked={selected === option.value}
            onchange={() => onselect(option.value)}
            class="sr-only"
          />
          {option.label}
        </label>
      {/each}
    </div>
  </fieldset>
{/snippet}

<div class="js-only relative" bind:this={root}>
  <button
    bind:this={trigger}
    type="button"
    class="tap"
    aria-label={labels.open}
    aria-expanded={open}
    aria-controls="settings-panel"
    onclick={() => (open = !open)}
  >
    <svg
      viewBox="0 0 24 24"
      class="size-6"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" /><circle
        cx="12"
        cy="12"
        r="4"
        fill="var(--accent)"
        stroke="none"
      />
    </svg>
  </button>
  <div
    id="settings-panel"
    hidden={!open}
    class="absolute top-full right-0 z-40 mt-1 w-[min(20rem,calc(100vw-2.25rem))] rounded-lg border border-line bg-surface p-5 shadow-xl"
  >
    <fieldset>
      <legend class="text-sm font-semibold">{labels.vinyl}</legend>
      <div class="mt-2 flex flex-wrap gap-1">
        {#each VINYLS as option (option.id)}
          <label
            title={option.name[locale]}
            class="tap cursor-pointer rounded-full border-2 border-transparent has-checked:border-text has-focus-visible:outline-3 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name="vinyl"
              value={option.id}
              checked={$vinyl === option.id}
              onchange={() => setVinyl(option.id)}
              class="sr-only"
            />
            <span class="sr-only">{option.name[locale]}</span>
            <span
              class="size-8 rounded-full"
              style:background="radial-gradient(circle, var(--surface) 0 12%, oklch(0.62 {0.19 *
                option.chroma}
              {option.hue}) 13%)"
            ></span>
          </label>
        {/each}
      </div>
    </fieldset>
    {@render choices(
      labels.mode,
      'mode',
      MODES.map((value) => ({ value, label: labels.modes[value] })),
      $mode,
      (value) => setMode(value as typeof $mode),
    )}
    {@render choices(
      labels.quality,
      'quality',
      QUALITIES.map((value) => ({ value, label: labels.qualities[value] })),
      $quality,
      (value) => setQuality(value as typeof $quality),
    )}
  </div>
</div>
