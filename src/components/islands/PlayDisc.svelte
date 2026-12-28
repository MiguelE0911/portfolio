<script lang="ts">
  import type { Dictionary } from '@/i18n/ui';
  import { activeDisc, playDisc, playing } from '@/stores/player';

  let { slug, labels }: { slug: string; labels: Dictionary['player'] } = $props();
  const current = $derived($activeDisc === slug && $playing);
</script>

<button
  type="button"
  class="js-only button-primary"
  onclick={() => (current ? playing.set(false) : playDisc(slug))}
>
  {current ? labels.playing : labels.put}
</button>
