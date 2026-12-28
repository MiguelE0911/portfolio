<script lang="ts">
  import type { Dictionary } from '@/i18n/ui';
  import { morphProjects } from '@/lib/morph';
  import { VIEWS, type View } from '@/lib/preferences';
  import { setView, view } from '@/stores/preferences';

  let { labels }: { labels: Dictionary['projects'] } = $props();

  // Trazos de cada icono en una cuadrícula de 24.
  const icons: Record<View, string> = {
    crate: 'M7 4h10M6 7.500h12M5 11h14v9H5z',
    carousel: 'M8 5h8v14H8zM4.500 7.500v9M19.500 7.500v9',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  };
</script>

<fieldset class="js-only flex rounded-full border-[1.5px] border-line">
  <legend class="sr-only">{labels.viewLabel}</legend>
  {#each VIEWS as option (option)}
    <label
      class="tap cursor-pointer gap-2 rounded-full px-3 text-sm font-semibold transition-colors has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
    >
      <input
        type="radio"
        name="view"
        value={option}
        checked={$view === option}
        onchange={() => morphProjects(() => setView(option))}
        class="sr-only"
      />
      <svg
        viewBox="0 0 24 24"
        class="hidden size-5 min-[26rem]:block"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d={icons[option]} />
      </svg>
      {labels.views[option]}
    </label>
  {/each}
</fieldset>
