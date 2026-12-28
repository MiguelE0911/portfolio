import { describe, expect, it } from 'vitest';
import {
  composeMail,
  EMPTY_DRAFT,
  MAX_LINK,
  MAX_MESSAGE,
  parseDraft,
  type Draft,
} from '@/lib/contact';
import { deckFrame, packRadius, START, stepDeck, type DeckState } from '@/visuals/ascii-tape/deck';

const draft = (message: string, name = 'Ana'): Draft => ({ reason: 'job', name, message });

describe('correo de contacto', () => {
  it('conserva tildes, símbolos y saltos de línea', () => {
    const message = 'Año nuevo & 100% listo\n¿Hablamos? #1 + 2=3';
    const mail = composeMail('a@b.co', 'De {name}: $& hola', draft(message, ' Ana & Co. '));
    const { pathname, searchParams } = new URL(mail.mailto);
    expect(pathname).toBe('a@b.co');
    expect(searchParams.get('subject')).toBe('De Ana & Co.: $& hola');
    expect(searchParams.get('body')).toBe(`${message.replace('\n', '\r\n')}\r\n\r\nAna & Co.`);
    expect([...searchParams.keys()]).toEqual(['subject', 'body']);
    expect(new URL(mail.gmail).searchParams.get('to')).toBe('a@b.co');
  });
  it('un mensaje normal completo cabe; uno que se dispara al codificarse se avisa', () => {
    const spanish = 'Me gustaría conversar sobre un sistema de reservas para mi negocio. '
      .repeat(20)
      .slice(0, MAX_MESSAGE);
    expect(composeMail('a@b.co', 'x', draft(spanish)).fits).toBe(true);
    const heavy = composeMail('a@b.co', 'x', draft('ñ'.repeat(MAX_MESSAGE)));
    expect(heavy.fits).toBe(false);
    expect(heavy.mailto.length).toBeGreaterThan(MAX_LINK);
  });
  it('un borrador dañado o ajeno no rompe el formulario', () => {
    for (const stored of [null, '', '{', '[]', '7', 'null', '{"name":5,"reason":"x"}']) {
      expect(parseDraft(stored)).toEqual(EMPTY_DRAFT);
    }
    expect(parseDraft(JSON.stringify(draft('Hola')))).toEqual(draft('Hola'));
    expect(parseDraft(JSON.stringify(draft('a'.repeat(5000)))).message).toHaveLength(MAX_MESSAGE);
  });
});

describe('grabadora', () => {
  const run = (state: DeckState, used: number, strokes: number, ready = false, steps = 60) => {
    let next = state;
    for (let i = 0; i < steps; i++) next = stepDeck(next, { used, strokes, ready }, 0.05);
    return next;
  };
  it('avanza al escribir, retrocede al borrar y se detiene sola', () => {
    const written = run(START, 0.5, 1);
    expect(written.used).toBeCloseTo(0.5, 2);
    expect(written.turn).toBeGreaterThan(0);
    expect(run(written, 0.5, 1, false, 200).speed).toBe(0);
    const erased = run(written, 0.2, 2);
    expect(erased.used).toBeCloseTo(0.2, 2);
    expect(erased.turn).toBeLessThan(written.turn);
  });
  it('al terminar se rebobina y muestra el rótulo', () => {
    const done = run(run(START, 0.8, 1), 0.8, 1, true);
    expect(done.used).toBeLessThan(0.01);
    expect(deckFrame(done, 'LISTO').accent.join('')).toContain('LISTO');
    expect(deckFrame(START, 'LISTO').base.join('')).toContain('REC');
  });
  it('la cinta pasa de un carrete al otro', () => {
    expect(packRadius(1)).toBeGreaterThan(packRadius(0.5));
    expect(packRadius(0)).toBeGreaterThan(0);
  });
});
