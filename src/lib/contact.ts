export const REASONS = ['project', 'job', 'other'] as const;
export type Reason = (typeof REASONS)[number];

export const MAX_NAME = 80;
export const MAX_MESSAGE = 1000;
/** Algunas apps de correo, sobre todo en Windows, cortan los enlaces más largos. */
export const MAX_LINK = 1900;

export interface Draft {
  reason: Reason;
  name: string;
  message: string;
}
export const EMPTY_DRAFT: Draft = { reason: 'project', name: '', message: '' };

export interface Mail {
  /** Abre la app de correo con todo escrito. */
  mailto: string;
  /** Alternativa para quien no tiene una app configurada. */
  gmail: string;
  subject: string;
  body: string;
  /** `false` si el enlace es tan largo que podría llegar cortado. */
  fits: boolean;
}

/** Redacta el correo. `subject` admite `{name}`. */
export function composeMail(to: string, subject: string, { name, message }: Draft): Mail {
  const title = subject.replace('{name}', () => name.trim());
  const body = `${message.trim()}\n\n${name.trim()}`;
  const [encodedTitle, encodedBody] = [title, body.replace(/\r?\n/g, '\r\n')].map(
    encodeURIComponent,
  );
  const mailto = `mailto:${to}?subject=${encodedTitle}&body=${encodedBody}`;
  return {
    mailto,
    gmail: `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(to)}&su=${encodedTitle}&body=${encodedBody}`,
    subject: title,
    body,
    fits: mailto.length <= MAX_LINK,
  };
}

/** Recupera un borrador guardado; ignora lo que no tenga la forma esperada. */
export function parseDraft(stored: string | null): Draft {
  try {
    const value = JSON.parse(stored ?? '{}') as Partial<Record<keyof Draft, unknown>>;
    const text = (field: unknown, limit: number) =>
      typeof field === 'string' ? field.slice(0, limit) : '';
    return {
      reason: REASONS.find((reason) => reason === value.reason) ?? EMPTY_DRAFT.reason,
      name: text(value.name, MAX_NAME),
      message: text(value.message, MAX_MESSAGE),
    };
  } catch {
    return { ...EMPTY_DRAFT };
  }
}
