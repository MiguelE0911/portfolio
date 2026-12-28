<script lang="ts">
  import { onMount, tick } from 'svelte';
  import type { Dictionary } from '@/i18n/ui';
  import {
    composeMail,
    EMPTY_DRAFT,
    MAX_MESSAGE,
    MAX_NAME,
    parseDraft,
    REASONS,
    type Mail,
  } from '@/lib/contact';
  import { STORAGE_PREFIX } from '@/lib/preferences';
  import { playClick } from '@/lib/sound';
  import { recorder } from '@/stores/recorder';

  interface Props {
    email: string;
    labels: Dictionary['contact']['form'];
    newTab: string;
  }
  let { email, labels, newTab }: Props = $props();

  const KEY = STORAGE_PREFIX + 'draft';
  let draft = $state({ ...EMPTY_DRAFT });
  let errors = $state<{ name?: string; message?: string }>({});
  let mail = $state<Mail | undefined>();
  let copied = $state<'yes' | 'no' | undefined>();
  let form: HTMLFormElement;
  let link: HTMLAnchorElement;
  const left = $derived(MAX_MESSAGE - draft.message.length);

  const used = () => draft.message.length / MAX_MESSAGE;

  onMount(() => {
    try {
      draft = parseDraft(sessionStorage.getItem(KEY));
    } catch {
      // Almacenamiento bloqueado: el formulario funciona igual, sin borrador.
    }
    recorder.set({ used: used(), strokes: 0, ready: false });
  });

  function onInput() {
    mail = undefined;
    copied = undefined;
    if (draft.name.trim()) delete errors.name;
    if (draft.message.trim()) delete errors.message;
    recorder.set({ used: used(), strokes: recorder.get().strokes + 1, ready: false });
    try {
      sessionStorage.setItem(KEY, JSON.stringify(draft));
    } catch {
      // Ver onMount.
    }
  }

  async function onSubmit(event: SubmitEvent) {
    event.preventDefault();
    errors = {
      ...(draft.name.trim() ? {} : { name: labels.nameError }),
      ...(draft.message.trim() ? {} : { message: labels.messageError }),
    };
    copied = undefined;
    if (errors.name || errors.message) {
      mail = undefined;
      await tick();
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    mail = composeMail(email, labels.subjects[draft.reason], draft);
    recorder.set({ ...recorder.get(), ready: true });
    playClick();
    if (!mail.fits) return;
    await tick();
    link.click();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(mail!.body);
      copied = 'yes';
    } catch {
      copied = 'no';
    }
  }
</script>

<form
  bind:this={form}
  class="js-only grid gap-6"
  novalidate
  onsubmit={onSubmit}
  oninput={onInput}
  aria-label={labels.label}
>
  <fieldset>
    <legend class="font-semibold">{labels.reason}</legend>
    <div class="mt-2 grid gap-2 sm:grid-cols-3">
      {#each REASONS as reason (reason)}
        <label
          class="tap cursor-pointer rounded-lg border-[1.5px] border-line px-4 py-3 text-center leading-tight font-semibold transition-colors hover:border-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name="reason"
            value={reason}
            bind:group={draft.reason}
            class="sr-only"
          />
          {labels.reasons[reason]}
        </label>
      {/each}
    </div>
  </fieldset>

  <div>
    <label for="contact-name" class="font-semibold">{labels.name}</label>
    <input
      id="contact-name"
      type="text"
      autocomplete="name"
      maxlength={MAX_NAME}
      bind:value={draft.name}
      aria-invalid={errors.name ? 'true' : undefined}
      aria-describedby={errors.name ? 'contact-name-error' : undefined}
      class="field mt-2"
    />
    {#if errors.name}<p id="contact-name-error" class="error">{errors.name}</p>{/if}
  </div>

  <div>
    <label for="contact-message" class="font-semibold">{labels.message}</label>
    <textarea
      id="contact-message"
      rows="5"
      maxlength={MAX_MESSAGE}
      placeholder={labels.hints[draft.reason]}
      bind:value={draft.message}
      aria-invalid={errors.message ? 'true' : undefined}
      aria-describedby={`${errors.message ? 'contact-message-error ' : ''}contact-left`}
      class="field mt-2"></textarea>
    {#if errors.message}<p id="contact-message-error" class="error">{errors.message}</p>{/if}
    <p id="contact-left" class="mt-1 text-sm text-muted tabular-nums">
      {labels.left.replace('{n}', String(left))}
    </p>
  </div>

  <div>
    <button type="submit" class="button-primary min-h-14 w-full text-lg">{labels.send}</button>
    <p class="mt-2 text-sm text-muted">{labels.note}</p>
  </div>

  <!-- Un enlace, y no `location`: el navegador lo trata como un clic normal en un correo. -->
  <a bind:this={link} href={mail?.mailto ?? `mailto:${email}`} hidden>{email}</a>
  <div role="status">
    {#if mail}
      <div class="rounded-lg border-[1.5px] border-accent p-5">
        <p class="font-semibold">{mail.fits ? labels.ready : labels.long}</p>
        <p class="mt-1 text-muted">
          {mail.fits ? labels.fallback : labels.longHelp}
          <span class="font-semibold text-text select-all">{email}</span>
        </p>
        <div class="mt-4 flex flex-wrap gap-3">
          <button type="button" class="button-outline" onclick={copy}>
            {copied === 'yes' ? labels.copied : labels.copy}
          </button>
          <a class="button-outline" href={mail.gmail} target="_blank" rel="noopener">
            {labels.gmail}
            <span aria-hidden="true">↗</span>
            <span class="sr-only">{newTab}</span>
          </a>
        </div>
        {#if copied === 'no'}<p class="error">{labels.copyError}</p>{/if}
      </div>
    {/if}
  </div>
</form>

<style>
  .field {
    display: block;
    width: 100%;
    min-height: 3.25rem;
    padding: 0.75rem 1rem;
    border: 1.5px solid var(--muted);
    border-radius: 0.5rem;
    background: var(--surface);
    color: var(--text);
    transition: border-color 150ms;
  }
  /* La grabadora queda fija arriba: el campo enfocado no debe esconderse debajo. */
  .field {
    scroll-margin-top: 16rem;
  }
  textarea.field {
    min-height: clamp(9rem, 22vw, 17rem);
    resize: vertical;
    line-height: 1.5;
  }
  .field::placeholder {
    color: var(--muted);
    opacity: 1;
  }
  .field:hover {
    border-color: var(--accent);
  }
  .field[aria-invalid='true'] {
    border-color: var(--text);
    border-width: 2.5px;
  }
  .error {
    margin-top: 0.375rem;
    font-weight: 600;
    &::before {
      content: '✕ ';
    }
  }
</style>
