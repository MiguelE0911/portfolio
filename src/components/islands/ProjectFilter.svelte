<script lang="ts">
  import type { Dictionary } from '@/i18n/ui';

  interface Props {
    languages: string[];
    total: number;
    labels: Dictionary['projects'];
  }
  let { languages, total, labels }: Props = $props();
  let selected = $state<string | null>(null);
  let override = $state<number | null>(null);
  const count = $derived(override ?? total);

  // Las tarjetas son HTML estático; el filtro solo las muestra u oculta.
  function select(language: string | null) {
    selected = language;
    const cards = [...document.querySelectorAll<HTMLElement>('[data-project]')];
    for (const card of cards) {
      card.hidden = language !== null && !card.dataset['languages']!.split('|').includes(language);
    }
    override = cards.filter((card) => !card.hidden).length;
  }
</script>

<div
  class="js-only mt-6 flex flex-wrap items-center gap-2"
  role="group"
  aria-label={labels.filterLabel}
>
  {#each [null, ...languages] as language (language)}
    <button
      type="button"
      aria-pressed={selected === language}
      onclick={() => select(language)}
      class="tap rounded-full border-[1.5px] border-line px-4 font-semibold transition-colors hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
    >
      {language ?? labels.all}
    </button>
  {/each}
  <p class="ml-1 text-muted" aria-live="polite">
    {(count === 1 ? labels.count.one : labels.count.other).replace('{n}', String(count))}
  </p>
</div>
