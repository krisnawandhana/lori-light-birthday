"use client";

import Image from "next/image";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { saveEvent, saveFeatured, saveMerch, signIn, type FormState } from "../actions";
import { Field, FormStatus, ZoneSelect, describedBy } from "./fields";
import { input, primaryButton } from "./ui";

const idle: FormState = { status: "idle" };

/*
  Submits without React's automatic form reset. That reset runs after every
  action, failed or not, so a rejected save used to wipe the form, including
  the photo the admin had just picked (a file input cannot be refilled).
  Here the form keeps everything on failure, and an "add" form clears itself
  only once the save has gone through.
*/
function useSubmit(action: (state: FormState, fd: FormData) => Promise<FormState>, resetOnSuccess: boolean) {
  const [state, run, pending] = useActionState(action, idle);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state.status === "ok") form.current?.reset();
  }, [state, resetOnSuccess]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => run(fd));
  };

  return { state, pending, form, onSubmit, errors: state.errors ?? {} };
}

function Actions({ pending, label, state }: { pending: boolean; label: string; state: FormState }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Saving…" : label}
      </button>
      <FormStatus status={state.status} message={state.message} />
    </div>
  );
}

/* Date, time, and zone as one group with one error, for start and premiere times. */
function WhenFields({
  p,
  legend,
  note,
  required,
  error,
  initial,
}: {
  p: string;
  legend: string;
  note?: string;
  required?: boolean;
  error?: string;
  initial?: { date?: string; time?: string; zone?: string };
}) {
  const errorId = `${p}-when-error`;
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium text-pearl">{legend}</legend>
      {note && <p className="mt-0.5 text-xs text-text-secondary">{note}</p>}
      <div className="grid grid-cols-[1fr_1fr] gap-3 sm:grid-cols-[1fr_8rem_6.5rem]">
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor={`${p}-date`} className="sr-only">
            Date
          </label>
          <input name="date" type="date" required={required} defaultValue={initial?.date} className={input} {...describedBy(`${p}-date`, error, false, errorId)} />
        </div>
        <div>
          <label htmlFor={`${p}-time`} className="sr-only">
            Time
          </label>
          <input name="time" type="time" required={required} defaultValue={initial?.time} className={input} {...describedBy(`${p}-time`, error, false, errorId)} />
        </div>
        <ZoneSelect id={`${p}-zone`} defaultValue={initial?.zone ?? "WIB"} hideLabel />
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-blush">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ login -- */

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, idle);
  return (
    <form action={action} className="space-y-5">
      <Field id="email" label="Email">
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.values?.email} className={input} />
      </Field>
      <Field id="password" label="Password">
        <input id="password" name="password" type="password" autoComplete="current-password" required className={input} />
      </Field>
      <FormStatus status={state.status} message={state.message} />
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

/* --------------------------------------------------------------- schedule -- */

export type EventInitial = { id: string; link: string; kind: string; date: string; time: string; zone: string };

export function EventForm({ initial }: { initial?: EventInitial }) {
  const { state, pending, form, onSubmit, errors: e } = useSubmit(saveEvent, !initial);
  const p = initial?.id ?? "new";

  return (
    <form ref={form} onSubmit={onSubmit} className="space-y-5">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <Field id={`${p}-link`} label="YouTube link" hint="Paste it as shared. Title and thumbnail are read from YouTube." error={e.link}>
        <input
          name="link"
          type="url"
          required
          placeholder="https://www.youtube.com/live/…"
          defaultValue={initial?.link}
          className={input}
          {...describedBy(`${p}-link`, e.link, true)}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-[11rem_1fr]">
        <Field id={`${p}-kind`} label="Kind" error={e.kind}>
          <select name="kind" defaultValue={initial?.kind ?? "Live"} className={input} {...describedBy(`${p}-kind`, e.kind)}>
            <option value="Live">Live stream</option>
            <option value="Premiere">Premiere</option>
          </select>
        </Field>
        <WhenFields p={p} legend="Starts at" required error={e.when} initial={initial} />
      </div>

      <Actions pending={pending} state={state} label={initial ? "Save changes" : "Add to schedule"} />
    </form>
  );
}

/* ---------------------------------------------------------------- content -- */

export type FeaturedInitial = { id: string; link: string; date: string; time: string; zone: string; sortOrder: string };

export function FeaturedForm({ initial }: { initial?: FeaturedInitial }) {
  const { state, pending, form, onSubmit, errors: e } = useSubmit(saveFeatured, !initial);
  const p = initial?.id ?? "new";

  return (
    <form ref={form} onSubmit={onSubmit} className="space-y-5">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <Field id={`${p}-link`} label="YouTube link" hint="A cover, an original, or any video to feature." error={e.link}>
        <input
          name="link"
          type="url"
          required
          placeholder="https://youtu.be/…"
          defaultValue={initial?.link}
          className={input}
          {...describedBy(`${p}-link`, e.link, true)}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
        <WhenFields
          p={p}
          legend="Premieres at"
          note="Optional. Leave empty for a video that is already out."
          error={e.when}
          initial={initial}
        />
        <Field id={`${p}-order`} label="Order" hint="Lower shows first." error={e.sort_order}>
          <input
            name="sort_order"
            type="number"
            step={1}
            defaultValue={initial?.sortOrder ?? "0"}
            className={input}
            {...describedBy(`${p}-order`, e.sort_order, true)}
          />
        </Field>
      </div>

      <Actions pending={pending} state={state} label={initial ? "Save changes" : "Add video"} />
    </form>
  );
}

/* ------------------------------------------------------------------ merch -- */

export type MerchInitial = {
  id: string;
  name: string;
  description: string;
  price: string;
  published: boolean;
  imagePath: string;
  imageUrl: string | null;
};

/*
  The photo field shows what will be saved: the chosen file as soon as it is
  picked, otherwise the current image, otherwise an empty frame. It clears
  with the form after a successful add.
*/
function ImageField({ p, current, name, error }: { p: string; current: string | null; name?: string; error?: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const owner = inputRef.current?.form;
    const clear = () => setPreview(null);
    owner?.addEventListener("reset", clear);
    return () => owner?.removeEventListener("reset", clear);
  }, []);

  /* Release the object URL when it is replaced or the field unmounts. */
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const id = `${p}-image`;
  return (
    <Field id={id} label="Image" hint="JPG, PNG, or WebP, up to 5 MB. Square works best." error={error}>
      <div className="mt-2 relative aspect-square w-full max-w-72 overflow-hidden rounded-md border border-dashed border-lilac/55 bg-abyss-deep">
        {preview ? (
          /* A local blob URL; next/image cannot optimise it and does not need to. */
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Preview of the chosen image" className="h-full w-full object-cover" />
        ) : current ? (
          <Image src={current} alt={name ? `Current image for ${name}` : "Current image"} fill sizes="18rem" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center px-6 text-center text-sm text-text-secondary">
            No image yet
          </span>
        )}
      </div>
      <input
        ref={inputRef}
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(ev) => {
          const file = ev.target.files?.[0];
          setPreview(file ? URL.createObjectURL(file) : null);
        }}
        className={`${input} max-w-72 file:mr-3 file:rounded-sm file:border-0 file:bg-lilac/20 file:px-3 file:py-1.5 file:text-sm file:text-pearl`}
        {...describedBy(id, error, true)}
      />
      {preview && current && <p className="mt-1.5 text-xs text-text-secondary">Replaces the current image when you save.</p>}
    </Field>
  );
}

export function MerchForm({ initial }: { initial?: MerchInitial }) {
  const { state, pending, form, onSubmit, errors: e } = useSubmit(saveMerch, !initial);
  const p = initial?.id ?? "new";

  return (
    <form ref={form} onSubmit={onSubmit} className="space-y-5">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      {initial?.imagePath && <input type="hidden" name="current_image" value={initial.imagePath} />}

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-5">
          <Field id={`${p}-name`} label="Name" error={e.name}>
            <input name="name" required maxLength={120} defaultValue={initial?.name} className={input} {...describedBy(`${p}-name`, e.name)} />
          </Field>

          <Field id={`${p}-price`} label="Price (Rp)" hint="Whole rupiah, for example 150000 or 150.000." error={e.price}>
            <input
              name="price"
              inputMode="numeric"
              required
              defaultValue={initial?.price}
              className={`${input} max-w-56`}
              {...describedBy(`${p}-price`, e.price, true)}
            />
          </Field>

          <Field id={`${p}-description`} label="Description" hint="Optional. Sizes, materials, what is in the set." error={e.description}>
            <textarea
              name="description"
              rows={5}
              maxLength={2000}
              defaultValue={initial?.description}
              className={input}
              {...describedBy(`${p}-description`, e.description, true)}
            />
          </Field>

          <div className="flex items-start gap-3">
            <input
              id={`${p}-published`}
              name="published"
              type="checkbox"
              defaultChecked={initial?.published ?? false}
              className="mt-0.5 h-5 w-5 shrink-0 accent-lilac"
            />
            <label htmlFor={`${p}-published`} className="text-sm text-pearl">
              Published
              <span className="block text-xs text-text-secondary">
                Unticked items stay hidden from the public site. Publishing needs an image.
              </span>
            </label>
          </div>
        </div>

        <ImageField p={p} current={initial?.imageUrl ?? null} name={initial?.name} error={e.image} />
      </div>

      <Actions pending={pending} state={state} label={initial ? "Save changes" : "Add item"} />
    </form>
  );
}
