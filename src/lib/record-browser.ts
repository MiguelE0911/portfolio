import { view } from '@/stores/preferences';
import {
  carouselPlacement,
  cratePlacement,
  FILTER_EVENT,
  RIFFLE_EVENT,
  loops,
  modulo,
  settle,
  stepTarget,
  wrapDistance,
} from './crate';
import { currentQuality } from './device';
import { onTick } from './ticker';

/** Último proyecto elegido o visitado: al volver, la caja se abre en él. */
let chosen: string | undefined;

const DRAG_THRESHOLD = 6;

/**
 * Mueve la caja y el carrusel. El HTML y el CSS ya los colocan; aquí solo se actualizan
 * `--d`, `--layer` y `--fade` de cada disco. En la vista de cuadrícula no interviene.
 */
class RecordBrowser extends HTMLElement {
  private records: HTMLElement[] = [];
  private position = 0;
  private velocity = 0;
  private target = 0;
  private stop: (() => void) | undefined;
  private drag:
    { id: number; x: number; from: number; moved: boolean; last: number; at: number } | undefined;
  private suppressClick = false;
  private cleanup: AbortController | undefined;
  private unlisten: (() => void) | undefined;

  connectedCallback() {
    this.cleanup = new AbortController();
    const { signal } = this.cleanup;
    this.collect();
    this.unlisten = view.listen(() => this.snap());

    this.addEventListener('pointerdown', (e) => this.onDown(e), { signal });
    this.addEventListener('pointermove', (e) => this.onMove(e), { signal });
    this.addEventListener('pointerup', (e) => this.onUp(e), { signal });
    this.addEventListener('pointercancel', (e) => this.onUp(e), { signal });
    this.addEventListener('dragstart', (e) => e.preventDefault(), { signal });
    this.addEventListener('keydown', (e) => this.onKey(e), { signal });
    this.addEventListener('focusin', (e) => this.onFocus(e), { signal });
    // En `window` para adelantarse al tocadiscos y al router, que escuchan en `document`.
    window.addEventListener('click', (e) => this.onClick(e), { signal, capture: true });
    document.addEventListener(FILTER_EVENT, () => this.collect(), { signal });
    this.querySelectorAll<HTMLElement>('[data-step]').forEach((button) =>
      button.addEventListener(
        'click',
        () => {
          this.step(Number(button.dataset['step']));
          this.announce();
        },
        { signal },
      ),
    );
    this.nameCovers();
  }

  disconnectedCallback() {
    this.cleanup?.abort();
    this.unlisten?.();
    this.halt();
  }

  private get endless() {
    return view.get() === 'carousel';
  }
  private get active() {
    return view.get() !== 'grid';
  }
  private get index() {
    return modulo(this.target, this.records.length);
  }

  /** Relee los discos visibles y conserva el elegido si sigue entre ellos. */
  private collect() {
    this.records = [...this.querySelectorAll<HTMLElement>('[data-project]')].filter(
      (record) => !record.hidden,
    );
    this.snap();
  }

  private snap() {
    const index = this.records.findIndex((record) => record.dataset['project'] === chosen);
    this.target = Math.max(0, index);
    this.position = this.target;
    this.velocity = 0;
    this.halt();
    this.mark();
    this.render();
  }

  private moveTo(target: number) {
    this.target = target;
    this.riffle();
    chosen = this.records[this.index]?.dataset['project'];
    if (currentQuality() === 'static') {
      this.position = target;
      this.render();
      return;
    }
    this.stop ??= onTick((delta) => {
      if (this.drag?.moved) return;
      // Resorte con un leve rebote, en pasos cortos para que sea estable a pocos FPS.
      for (let left = delta; left > 0; left -= 1 / 120) {
        const dt = Math.min(left, 1 / 120);
        this.velocity += ((this.target - this.position) * 130 - this.velocity * 19) * dt;
        this.position += this.velocity * dt;
      }
      if (Math.abs(this.target - this.position) < 0.002 && Math.abs(this.velocity) < 0.02) {
        this.position = this.target;
        this.velocity = 0;
        this.halt();
      }
      this.render();
    });
  }

  private halt() {
    this.stop?.();
    this.stop = undefined;
  }

  private step(direction: number) {
    this.moveTo(stepTarget(this.target, direction, this.records.length, this.endless));
  }

  /** Lleva un disco al frente; en el carrusel, por el lado más corto. */
  private select(record: HTMLElement) {
    const index = this.records.indexOf(record);
    if (index === -1 || index === this.index) return;
    this.moveTo(
      this.endless ? this.target + wrapDistance(index - this.index, this.records.length) : index,
    );
  }

  private mark() {
    const selected = this.records[this.index];
    const changed = selected && !selected.hasAttribute('data-selected');
    this.querySelectorAll('[data-selected]').forEach(
      (record) => record !== selected && record.removeAttribute('data-selected'),
    );
    selected?.setAttribute('data-selected', '');
    this.querySelector('[data-counter]')!.textContent =
      `${this.index + 1} / ${this.records.length}`;
    return changed;
  }

  /** Marca el disco elegido y, si cambió, avisa para levantar polvo. */
  private riffle() {
    if (this.mark()) {
      document.dispatchEvent(new CustomEvent(RIFFLE_EVENT, { detail: this.velocity }));
    }
  }

  private announce() {
    const status = this.querySelector<HTMLElement>('[data-status]')!;
    status.textContent = status.dataset['template']!.replace(
      '{title}',
      this.records[this.index]?.dataset['title'] ?? '',
    )
      .replace('{n}', String(this.index + 1))
      .replace('{total}', String(this.records.length));
  }

  private render() {
    if (!this.active) return;
    const count = this.records.length;
    this.records.forEach((record, index) => {
      const { distance, layer, opacity } = this.endless
        ? carouselPlacement(index, this.position, count)
        : cratePlacement(index, this.position);
      record.style.setProperty('--d', distance.toFixed(4));
      record.style.setProperty('--layer', String(layer));
      record.style.setProperty('--fade', opacity.toFixed(3));
    });
  }

  /** Al navegar solo viaja la portada elegida; las demás se funden con la página. */
  nameCovers(slug = chosen ?? this.records[0]?.dataset['project']) {
    this.querySelectorAll<HTMLElement>('[data-cover]').forEach((cover) => {
      cover.style.viewTransitionName = cover.dataset['cover'] === slug ? '' : 'none';
    });
  }

  private recordAt(event: Event) {
    const element = event.target instanceof Element ? event.target : null;
    return element?.closest('.sleeve')?.closest<HTMLElement>('[data-project]') ?? null;
  }

  private onDown(event: PointerEvent) {
    this.suppressClick = false;
    if (!this.active || event.button !== 0 || !this.recordAt(event)) return;
    this.drag = {
      id: event.pointerId,
      x: event.clientX,
      from: this.position,
      moved: false,
      last: this.position,
      at: event.timeStamp,
    };
  }

  private onMove(event: PointerEvent) {
    const { drag } = this;
    if (drag?.id !== event.pointerId) return;
    const offset = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(offset) < DRAG_THRESHOLD) return;
      drag.moved = true;
      this.setPointerCapture(event.pointerId);
      this.dataset['dragging'] = '';
    }
    const width = this.querySelector('.sleeve')!.clientWidth || 300;
    let next = drag.from - offset / (width * 0.55);
    if (!(this.endless && loops(this.records.length))) {
      // Resistencia al llegar al final de la caja.
      const last = this.records.length - 1;
      if (next < 0) next = next * 0.25;
      if (next > last) next = last + (next - last) * 0.25;
    }
    const elapsed = Math.max(1, event.timeStamp - drag.at) / 1000;
    this.velocity = this.velocity * 0.5 + ((next - drag.last) / elapsed) * 0.5;
    drag.last = next;
    drag.at = event.timeStamp;
    this.position = next;
    this.target = settle(next, 0, this.records.length, this.endless);
    this.riffle();
    this.render();
  }

  private onUp(event: PointerEvent) {
    const { drag } = this;
    if (drag?.id !== event.pointerId) return;
    this.drag = undefined;
    if (!drag.moved) return;
    delete this.dataset['dragging'];
    this.suppressClick = event.type === 'pointerup';
    // Si el dedo se detuvo antes de soltar, no hay impulso.
    if (event.timeStamp - drag.at > 80) this.velocity = 0;
    this.velocity = Math.max(-12, Math.min(12, this.velocity));
    this.moveTo(settle(this.position, this.velocity, this.records.length, this.endless));
  }

  private onClick(event: MouseEvent) {
    if (this.suppressClick) {
      this.suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (!(event.target instanceof Node) || !this.contains(event.target)) return;
    const record = this.recordAt(event);
    const modified = event.ctrlKey || event.metaKey || event.shiftKey;
    if (!this.active || modified || !record || record === this.records[this.index]) return;
    event.preventDefault();
    event.stopPropagation();
    this.select(record);
  }

  /** Recorrer los títulos con el teclado o un lector de pantalla trae cada disco al frente. */
  private onFocus(event: FocusEvent) {
    const record = (event.target as Element)
      .closest('.info')
      ?.closest<HTMLElement>('[data-project]');
    if (this.active && record) this.select(record);
  }

  private onKey(event: KeyboardEvent) {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!this.active || !direction || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    this.step(direction);
    if ((event.target as Element).closest('.info')) {
      this.records[this.index]
        ?.querySelector<HTMLElement>('[data-title-link]')
        ?.focus({ preventScroll: true });
    } else this.announce();
  }
}

if (!customElements.get('record-browser')) {
  customElements.define('record-browser', RecordBrowser);

  document.addEventListener('astro:before-preparation', (event) => {
    const { to } = event as Event & { to: URL };
    const slug = to.pathname.split('/').filter(Boolean).at(-1);
    const browser = document.querySelector<RecordBrowser>('record-browser');
    if (!browser) return;
    if (slug && browser.querySelector(`[data-project="${CSS.escape(slug)}"]`)) chosen = slug;
    browser.nameCovers();
  });
  // Al salir de un proyecto, su disco queda elegido aunque se llegara por otro camino.
  document.addEventListener('astro:before-swap', () => {
    chosen =
      document.querySelector<HTMLElement>('[data-project-page]')?.dataset['projectPage'] ?? chosen;
  });
}
