import { view } from '@/stores/preferences';
import { currentQuality } from './device';

/**
 * Portadas que viajan. Del carrusel, solo la elegida: el navegador deforma las inclinadas al
 * interpolar su perspectiva, así que esas se funden.
 */
function nameCovers() {
  const onlySelected = view.get() === 'carousel';
  document.querySelectorAll<HTMLElement>('[data-project]').forEach((record) => {
    const travels = !onlySelected || record.hasAttribute('data-selected');
    record.querySelector<HTMLElement>('[data-cover]')!.style.viewTransitionName = travels
      ? ''
      : 'none';
  });
}

/**
 * Aplica un cambio de disposición. Las portadas viajan a su nuevo sitio si el navegador lo
 * permite y el visitante quiere animaciones; si no, el cambio es inmediato.
 */
export function morphProjects(update: () => void) {
  if (!document.startViewTransition || currentQuality() === 'static') {
    update();
    return;
  }
  const root = document.documentElement;
  nameCovers();
  root.dataset['morph'] = '';
  const transition = document.startViewTransition(() => {
    update();
    nameCovers();
  });
  const done = () => delete root.dataset['morph'];
  // `ready` se rechaza si otra transición la interrumpe: el cambio ya se aplicó.
  transition.ready.catch(() => {});
  transition.finished.then(done, done);
}
