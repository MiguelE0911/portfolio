import { mount as mountComponent, unmount } from 'svelte';
import { readTokenRgb } from '@/lib/visuals/theme';
import type { VisualModule } from '@/lib/visuals/types';
import Vinyl from './Vinyl.svelte';

const readColors = () => ({ label: readTokenRgb('accent'), ink: readTokenRgb('sleeve') });

export const mount: VisualModule['mount'] = ({ host, quality }) => {
  const props = $state({ host, quality, running: false, colors: readColors() });
  const component = mountComponent(Vinyl, { target: host, props });

  return {
    pause: () => void (props.running = false),
    resume: () => void (props.running = true),
    refreshTheme: () => void (props.colors = readColors()),
    destroy: () => void unmount(component),
  };
};
