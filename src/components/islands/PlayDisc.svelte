<script lang="ts">
  import type { Dictionary } from '@/i18n/ui';
  import { activeDisc, playDisc, playing, sound } from '@/stores/player';

  let { slug, labels }: { slug: string; labels: Dictionary['player'] } = $props();
  // Un disco puede girar en silencio: solo "suena" si además hay sonido.
  const audible = $derived($activeDisc === slug && $playing && $sound);
</script>

<button
  type="button"
  class="js-only button-primary"
  onclick={() => (audible ? playing.set(false) : playDisc(slug))}
>
  {audible ? labels.playing : labels.put}
</button>
