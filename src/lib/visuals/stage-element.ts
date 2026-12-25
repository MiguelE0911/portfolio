import { currentQuality, onQualityChange } from '@/lib/device';
import { getVisual } from './registry';
import { onThemeChange } from './theme';
import type { VisualInstance } from './types';
import { hasWebgl, webglSlots, type SlotOwner } from './webgl-slots';

/**
 * Ciclo de vida de una pieza visual: carga al acercarse, pausa al salir de pantalla o
 * al ocultar la pestaña y libera todo al desaparecer. `data-state` refleja la fase:
 * static | loading | running | paused.
 */
export class VisualStage extends HTMLElement implements SlotOwner {
  private instance: VisualInstance | undefined;
  private visible = false;
  private cleanups: (() => void)[] = [];
  /** Cambia en cada montaje o desmontaje; invalida las cargas que lleguen tarde. */
  private generation = 0;
  private loading = false;

  connectedCallback() {
    this.setState('static');
    const near = new IntersectionObserver(([entry]) => entry!.isIntersecting && void this.load(), {
      rootMargin: '200px',
    });
    const seen = new IntersectionObserver((entries) => {
      this.visible = entries.at(-1)!.isIntersecting;
      if (this.visible && !this.instance) void this.load();
      this.sync();
    });
    near.observe(this);
    seen.observe(this);
    const onVisibility = () => this.sync();
    document.addEventListener('visibilitychange', onVisibility);
    this.cleanups = [
      () => near.disconnect(),
      () => seen.disconnect(),
      () => document.removeEventListener('visibilitychange', onVisibility),
      onThemeChange(() => this.instance?.refreshTheme?.()),
      onQualityChange(() => {
        this.unload();
        if (this.visible) void this.load();
      }),
    ];
  }

  disconnectedCallback() {
    this.cleanups.forEach((clean) => clean());
    this.cleanups = [];
    this.visible = false;
    this.unload();
  }

  isVisible() {
    return this.visible;
  }

  evict() {
    this.unload();
  }

  private async load() {
    const quality = currentQuality();
    const definition = getVisual(this.dataset['visual'] ?? '');
    const host = this.querySelector<HTMLElement>('[data-stage-host]');
    if (this.instance || this.loading || quality === 'static' || !definition || !host) return;
    if (definition.webgl && (!hasWebgl() || !webglSlots.acquire(this))) return;

    const generation = ++this.generation;
    this.loading = true;
    this.setState('loading');
    try {
      const module = await definition.load();
      if (generation !== this.generation) return;
      const instance = await module.mount({ host, quality });
      if (generation !== this.generation) {
        instance.destroy();
        return;
      }
      this.instance = instance;
      this.loading = false;
      this.sync();
    } catch (error) {
      // La versión estática sigue visible: el fallo no rompe la página.
      console.error(`No se pudo montar la pieza "${this.dataset['visual']}"`, error);
      if (generation === this.generation) this.unload();
    }
  }

  private unload() {
    this.generation++;
    this.loading = false;
    this.instance?.destroy();
    this.instance = undefined;
    webglSlots.release(this);
    this.setState('static');
  }

  private sync() {
    if (!this.instance) return;
    const run = this.visible && !document.hidden;
    if (run) this.instance.resume();
    else this.instance.pause();
    this.setState(run ? 'running' : 'paused');
  }

  private setState(state: 'static' | 'loading' | 'running' | 'paused') {
    this.dataset['state'] = state;
  }
}

if (!customElements.get('visual-stage')) customElements.define('visual-stage', VisualStage);
