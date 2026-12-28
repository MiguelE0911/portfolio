import { currentQuality } from './device';
import type { createBackdrop } from './viewer-backdrop';

const SWIPE = 48;

/**
 * Tira de capturas y su visor. Sin JavaScript cada captura es un enlace a la imagen grande.
 * El visor es un `<dialog>`: el navegador se ocupa del foco, de Escape y del botón atrás.
 */
class ShotGallery extends HTMLElement {
  private index = 0;
  private cleanup: AbortController | undefined;
  private backdrop: ReturnType<typeof createBackdrop> | undefined;
  private swipe: { id: number; x: number; y: number } | undefined;

  connectedCallback() {
    this.cleanup = new AbortController();
    const { signal } = this.cleanup;
    this.shots.forEach((shot, index) =>
      shot.addEventListener(
        'click',
        (event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          this.open(index);
        },
        { signal },
      ),
    );
    const on = (name: string, action: () => void) =>
      this.querySelectorAll(`[data-action="${name}"]`).forEach((button) =>
        button.addEventListener('click', action, { signal }),
      );
    on('scroll-previous', () => this.scrollStrip(-1));
    on('scroll-next', () => this.scrollStrip(1));
    on('previous', () => this.show(this.index - 1));
    on('next', () => this.show(this.index + 1));
    on('zoom', () => this.zoom());
    on('close', () => this.close());

    const { dialog, frame, picture } = this;
    picture.addEventListener('click', (event) => this.zoom(event), { signal });
    // Un clic fuera de la imagen cierra.
    frame.addEventListener('click', (event) => event.target === frame && this.close(), { signal });
    frame.addEventListener('pointerdown', (e) => this.startSwipe(e), { signal });
    frame.addEventListener('pointerup', (e) => this.endSwipe(e), { signal });
    frame.addEventListener('pointercancel', () => (this.swipe = undefined), { signal });
    dialog.addEventListener('keydown', (event) => this.onKey(event), { signal });
    dialog.addEventListener('cancel', (event) => this.onCancel(event), { signal });
    dialog.addEventListener('close', () => this.onClose(), { signal });
  }

  disconnectedCallback() {
    this.cleanup?.abort();
    this.backdrop?.destroy();
    this.backdrop = undefined;
  }

  private get shots() {
    return [...this.querySelectorAll<HTMLAnchorElement>('[data-shot]')];
  }
  private get dialog() {
    return this.querySelector('dialog')!;
  }
  private get frame() {
    return this.querySelector<HTMLElement>('[data-frame]')!;
  }
  private get picture() {
    return this.querySelector<HTMLImageElement>('[data-full]')!;
  }
  private get zoomed() {
    return this.dialog.hasAttribute('data-zoomed');
  }

  /** Hace viajar la captura entre la tira y el visor. */
  private morph(from: HTMLElement, to: HTMLElement, update: () => void) {
    if (!document.startViewTransition || currentQuality() === 'static') {
      update();
      return;
    }
    from.style.viewTransitionName = 'shot';
    const transition = document.startViewTransition(() => {
      from.style.viewTransitionName = '';
      update();
      to.style.viewTransitionName = 'shot';
    });
    const done = () => (to.style.viewTransitionName = '');
    transition.ready.catch(() => {});
    transition.finished.then(done, done);
  }

  private open(index: number) {
    this.morph(this.shots[index]!.querySelector('img')!, this.picture, () => {
      this.dialog.showModal();
      this.show(index);
    });
    void this.startBackdrop();
  }

  private async startBackdrop() {
    const { createBackdrop } = await import('./viewer-backdrop');
    if (!this.dialog.open || this.backdrop) return;
    this.backdrop = createBackdrop(this.querySelector<HTMLElement>('[data-backdrop]')!);
    this.backdrop.show(this.shots[this.index]!.querySelector('img')!);
  }

  private show(next: number) {
    const { shots, picture } = this;
    this.index = (next + shots.length) % shots.length;
    const shot = shots[this.index]!;
    const thumb = shot.querySelector('img')!;
    this.setZoom(false);
    picture.width = Number(shot.dataset['width']);
    picture.height = Number(shot.dataset['height']);
    picture.alt = thumb.alt;
    // La miniatura ya está descargada: se ve al instante mientras llega la grande.
    picture.src = thumb.currentSrc || thumb.src;
    const full = new Image();
    full.src = shot.href;
    full.decode().then(
      () => {
        if (shots[this.index] === shot) picture.src = shot.href;
      },
      () => {},
    );
    this.querySelector('[data-legend]')!.textContent = shot.dataset['caption']!;
    this.querySelector('[data-position]')!.textContent = `${this.index + 1} / ${shots.length}`;
    if (thumb.complete) this.backdrop?.show(thumb);
    else thumb.decode().then(() => shots[this.index] === shot && this.backdrop?.show(thumb));
  }

  private close() {
    if (!this.dialog.open) return;
    const thumb = this.shots[this.index]!.querySelector('img')!;
    this.setZoom(false);
    this.morph(this.picture, thumb, () => {
      this.dialog.close();
      this.shots[this.index]!.scrollIntoView({
        block: 'nearest',
        inline: 'center',
        behavior: 'instant',
      });
    });
  }

  /** Escape: primero quita el zoom y después cierra. */
  private onCancel(event: Event) {
    event.preventDefault();
    if (this.zoomed) this.setZoom(false);
    else this.close();
  }

  private onClose() {
    this.backdrop?.destroy();
    this.backdrop = undefined;
    // El foco vuelve a la captura que se estaba viendo, no a la que abrió el visor.
    this.shots[this.index]!.focus({ preventScroll: true });
  }

  private zoom(event?: MouseEvent) {
    const { frame, picture } = this;
    const box = picture.getBoundingClientRect();
    const at = event
      ? { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height }
      : { x: 0.5, y: 0 };
    if (!this.zoomed) {
      // Hasta su tamaño real, siempre que el cambio se note y no sea desmedido.
      const width = Math.min(box.width * 2.5, Math.max(box.width * 1.5, picture.width));
      picture.style.setProperty('--zoom', `${Math.round(width)}px`);
    }
    this.setZoom(!this.zoomed);
    // Acerca hacia el punto tocado.
    frame.scrollTo({
      left: at.x * picture.clientWidth - frame.clientWidth / 2,
      top: at.y * picture.clientHeight - frame.clientHeight / 2,
      behavior: 'instant',
    });
  }

  private setZoom(on: boolean) {
    this.dialog.toggleAttribute('data-zoomed', on);
    this.querySelector('[data-action="zoom"]')!.setAttribute('aria-pressed', String(on));
  }

  private onKey(event: KeyboardEvent) {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    // Con zoom, las flechas desplazan la imagen.
    if (!direction || this.zoomed) return;
    event.preventDefault();
    this.show(this.index + direction);
  }

  private startSwipe(event: PointerEvent) {
    const pinched = (window.visualViewport?.scale ?? 1) > 1.01;
    this.swipe =
      event.pointerType === 'mouse' || !event.isPrimary || this.zoomed || pinched
        ? undefined
        : { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  private endSwipe(event: PointerEvent) {
    const { swipe } = this;
    this.swipe = undefined;
    if (swipe?.id !== event.pointerId) return;
    const [dx, dy] = [event.clientX - swipe.x, event.clientY - swipe.y];
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.5) {
      this.show(this.index + (dx < 0 ? 1 : -1));
    }
  }

  private scrollStrip(direction: number) {
    const strip = this.querySelector<HTMLElement>('[data-strip]')!;
    strip.scrollBy({
      left: direction * strip.clientWidth * 0.8,
      behavior: currentQuality() === 'static' ? 'instant' : 'smooth',
    });
  }
}

if (!customElements.get('shot-gallery')) customElements.define('shot-gallery', ShotGallery);
