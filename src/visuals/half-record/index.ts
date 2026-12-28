import { setCrackleRate } from '@/lib/crackle';
import { createSpin } from '@/lib/spin';
import type { VisualModule } from '@/lib/visuals/types';
import { activeDisc, playing } from '@/stores/player';
import { ARM_REST, armAngle, bandAt } from './geometry';

const CRUISE = (100 / 3 / 60) * Math.PI * 2; // 33⅓ rpm

/** Gira el disco, mueve el brazo según la lectura y enlaza surcos con características. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  const stage = host.closest<HTMLElement>('[data-record]')!;
  const page = host.closest<HTMLElement>('[data-project-page]')!;
  const platter = stage.querySelector<SVGElement>('[data-spin]')!;
  const arm = page.querySelector<SVGElement>('[data-arm]')!;
  const bands = [...stage.querySelectorAll<SVGElement>('[data-band]')];
  const tracks = [...page.querySelectorAll<HTMLElement>('[data-track]')];
  const slug = stage.dataset['record'];
  const controller = new AbortController();
  const { signal } = controller;

  const loaded = () => activeDisc.get() === slug;
  const cruise = () => (loaded() && !playing.get() ? 0 : CRUISE);
  const spin = createSpin({
    target: host,
    cruise: cruise(),
    fps: quality === 'full' ? 60 : 30,
    onChange(angle, velocity) {
      platter.style.transform = `rotate(${angle.toFixed(3)}rad)`;
      setCrackleRate(velocity / CRUISE);
    },
  });

  function moveArm() {
    const length = document.documentElement.scrollHeight - innerHeight;
    const progress = length > 0 ? scrollY / length : 0;
    const down = loaded() && playing.get();
    arm.dataset['arm'] = down ? 'down' : 'rest';
    arm.style.transform = `rotate(${(down ? armAngle(progress) : ARM_REST).toFixed(2)}deg)`;
  }
  const update = () => {
    spin.setCruise(cruise());
    moveArm();
  };
  const stops = [activeDisc.listen(update), playing.listen(update)];
  addEventListener('scroll', moveArm, { signal, passive: true });
  addEventListener('resize', moveArm, { signal });
  moveArm();

  const highlight = (index: number) =>
    [bands, tracks].forEach((items) =>
      items.forEach((item, i) => item.toggleAttribute('data-on', i === index)),
    );
  tracks.forEach((track, index) => {
    track.addEventListener('pointerenter', () => highlight(index), { signal });
    track.addEventListener('pointerleave', () => highlight(-1), { signal });
  });
  host.addEventListener(
    'pointermove',
    (event) => {
      const box = host.getBoundingClientRect();
      const radius = Math.hypot(
        event.clientX - box.left - box.width / 2,
        event.clientY - box.top - box.height / 2,
      );
      highlight(bandAt((radius / box.width) * 240, bands.length));
    },
    { signal },
  );
  host.addEventListener('pointerleave', () => highlight(-1), { signal });

  return {
    pause() {
      spin.pause();
      setCrackleRate(1);
    },
    resume: spin.resume,
    destroy() {
      controller.abort();
      stops.forEach((stop) => stop());
      highlight(-1);
      spin.destroy();
      setCrackleRate(1);
    },
  };
};
