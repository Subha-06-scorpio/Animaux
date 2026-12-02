"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, Check, Copy, ImageUp, Loader2, Mail, Minus, Phone, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFieldArray, useForm, type FieldErrors } from "react-hook-form";
import { createSubmissionUploadAction, registerAction, type RegisterResult } from "@/app/actions/public";
import { Paw } from "@/components/art/motifs";
import { WhatsAppIcon } from "@/components/ui/icons";
import { compressImage } from "@/lib/image";
import type { PublicEvent } from "@/lib/queries";
import { registrationSchema, YEARS, type RegistrationInput } from "@/lib/schemas";
import { questionRequired, questionVisible } from "@/lib/types";
import { cn, deadlineLabel, eventTimeLabel, formatDate, formatFee, isPlaceholder, telLink, whatsappLink } from "@/lib/utils";

const STORE_KEY = "animaux-participant";
type Saved = Pick<RegistrationInput, "fullName" | "institution" | "year" | "email" | "phone">;

function loadSaved(): Partial<Saved> {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    setTimeout(() => ref.current?.querySelector<HTMLElement>("input,button")?.focus(), 60);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);
  return ref;
}

export function RegistrationDialog({ event, onClose }: { event: PublicEvent; onClose: () => void }) {
  const ref = useDialog(onClose);
  const [result, setResult] = useState<Extract<RegisterResult, { ok: true }> | null>(null);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-night/80 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reg-title"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
        className="relative flex max-h-[94svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-ivory/15 bg-midnight shadow-2xl sm:rounded-3xl"
      >
        <header className="relative shrink-0 overflow-hidden border-b border-ivory/10 bg-gradient-to-br from-forest to-midnight px-6 py-5 pr-16">
          <div className="topo absolute inset-0 opacity-60" aria-hidden />
          <p className="eyebrow relative">{result ? "Registration confirmed" : "Register · " + (event.participation === "team" ? `Team of ${event.teamMin}–${event.teamMax}` : "Individual")}</p>
          <h2 id="reg-title" className="relative mt-1 font-display text-2xl sm:text-3xl">{event.name}</h2>
          <p className="relative mt-1 text-xs text-mist">
            {[event.eventDate && formatDate(event.eventDate), (event.startTime || event.endTime) && eventTimeLabel(event), event.venue].filter(Boolean).join(" · ")} · Fee: {formatFee(event.fee)}
          </p>
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-ivory/20 hover:border-gold hover:text-gold">
            <X size={18} />
          </button>
        </header>
        <div key={result ? "done" : "form"} className="overflow-y-auto overscroll-contain">
          {result ? <Success result={result} event={event} onClose={onClose} onAgain={() => setResult(null)} /> : <RegistrationForm event={event} onDone={setResult} />}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Err({ msg }: { msg?: string }) {
  return msg ? <p className="field-error" role="alert">{msg}</p> : null;
}

function RegistrationForm({ event, onDone }: { event: PublicEvent; onDone: (r: Extract<RegisterResult, { ok: true }>) => void }) {
  const schema = useMemo(() => registrationSchema(event), [event]);
  const isTeam = event.participation === "team";
  const minOthers = isTeam ? event.teamMin - 1 : 0;
  const maxOthers = isTeam ? event.teamMax - 1 : 0;
  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationInput>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      eventId: event.id,
      fullName: "",
      institution: "",
      department: "",
      email: "",
      phone: "",
      teamName: "",
      teamMembers: Array.from({ length: minOthers }, () => ({ name: "", phone: "" })),
      answers: {},
      website: "",
    },
  });
  const members = useFieldArray({ control, name: "teamMembers" });

  // Prefill personal details from a previous registration on this device.
  useEffect(() => {
    const saved = loadSaved();
    if (saved.fullName) reset((v) => ({ ...v, ...saved }));
  }, [reset]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError("");
    const res = await registerAction(values);
    if (res.ok) {
      try {
        const { fullName, institution, year, email, phone } = values;
        localStorage.setItem(STORE_KEY, JSON.stringify({ fullName, institution, year, email, phone }));
      } catch {}
      onDone(res);
      return;
    }
    setServerError(res.error);
    for (const [path, message] of Object.entries(res.fieldErrors ?? {})) setError(path as keyof RegistrationInput, { message });
  });

  const e = errors as FieldErrors<RegistrationInput> & { answers?: Record<string, { message?: string }> };
  const aria = (has: unknown) => ({ "aria-invalid": has ? true : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8 p-6">
      {/* Honeypot */}
      <div aria-hidden className="absolute left-[-9999px] h-0 overflow-hidden">
        <label>
          Website <input tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <fieldset className="space-y-4">
        <legend className="eyebrow mb-4">{isTeam ? "Team leader" : "Your details"}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="fullName">Full name *</label>
            <input id="fullName" className="field" autoComplete="name" {...aria(e.fullName)} {...register("fullName")} />
            <Err msg={e.fullName?.message} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="institution">College *</label>
            <input id="institution" className="field" autoComplete="organization" {...aria(e.institution)} {...register("institution")} />
            <Err msg={e.institution?.message} />
          </div>
          <div>
            <label className="label" htmlFor="year">Year *</label>
            <select id="year" className="field" defaultValue="" {...aria(e.year)} {...register("year")}>
              <option value="" disabled>Select year</option>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
            <Err msg={e.year?.message} />
          </div>
          <div>
            <label className="label" htmlFor="phone">Contact number *</label>
            <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98xxxxxxxx" className="field" {...aria(e.phone)} {...register("phone")} />
            <Err msg={e.phone?.message} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="email">Email <span className="font-normal text-mist">(optional — for a confirmation email)</span></label>
            <input id="email" type="email" inputMode="email" autoComplete="email" className="field" {...aria(e.email)} {...register("email")} />
            <Err msg={e.email?.message} />
          </div>
        </div>
      </fieldset>

      {isTeam && (
        <fieldset className="space-y-4">
          <legend className="eyebrow mb-4">Your team</legend>
          <div>
            <label className="label" htmlFor="teamName">Team name *</label>
            <input id="teamName" className="field" {...aria(e.teamName)} {...register("teamName")} />
            <Err msg={e.teamName?.message} />
          </div>
          <p className="text-sm text-mist">
            You + {minOthers === maxOthers ? minOthers : `${minOthers}–${maxOthers}`} other member{maxOthers === 1 ? "" : "s"}. A phone number for members is optional.
          </p>
          <ol className="space-y-3">
            {members.fields.map((f, i) => (
              <li key={f.id} className="rounded-2xl border border-ivory/10 bg-night/40 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-xs tracking-widest text-gold">MEMBER {i + 2}</span>
                  {members.fields.length > minOthers && (
                    <button type="button" onClick={() => members.remove(i)} className="flex items-center gap-1 text-xs text-mist hover:text-ember-bright">
                      <Minus size={14} /> Remove
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="sr-only" htmlFor={`m${i}n`}>Member {i + 2} name</label>
                    <input id={`m${i}n`} className="field" placeholder="Full name *" {...aria(e.teamMembers?.[i]?.name)} {...register(`teamMembers.${i}.name`)} />
                    <Err msg={e.teamMembers?.[i]?.name?.message} />
                  </div>
                  <div>
                    <label className="sr-only" htmlFor={`m${i}p`}>Member {i + 2} phone</label>
                    <input id={`m${i}p`} type="tel" className="field" placeholder="Phone" {...aria(e.teamMembers?.[i]?.phone)} {...register(`teamMembers.${i}.phone`)} />
                    <Err msg={e.teamMembers?.[i]?.phone?.message} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <Err msg={e.teamMembers?.message ?? e.teamMembers?.root?.message} />
          {members.fields.length < maxOthers && (
            <button type="button" onClick={() => members.append({ name: "", phone: "" })} className="btn btn-ghost py-2 text-xs">
              <Plus size={14} /> Add member
            </button>
          )}
        </fieldset>
      )}

      {event.extraQuestions.length > 0 && (
        <fieldset className="space-y-4">
          <legend className="eyebrow mb-4">A few event questions</legend>
          {event.extraQuestions.map((q) => {
            const id = `q-${q.id}`;
            const err = e.answers?.[q.id]?.message;
            const answers = (watch("answers") ?? {}) as Record<string, string | undefined>;
            if (!questionVisible(q, answers)) return null;
            return (
              <div key={q.id}>
                <label className="label" htmlFor={id}>{q.label}{questionRequired(q, answers) && " *"}</label>
                {q.help && <p className="-mt-1 mb-2 text-xs text-mist">{q.help}</p>}
                {q.type === "file" ? (
                  <PhotoUpload
                    id={id}
                    eventId={event.id}
                    minLongSide={q.minLongSide}
                    value={watch(`answers.${q.id}`) ?? ""}
                    invalid={!!err}
                    onChange={(url) => setValue(`answers.${q.id}`, url, { shouldValidate: true })}
                  />
                ) : q.type === "select" ? (
                  <select id={id} className="field" defaultValue="" {...aria(err)} {...register(`answers.${q.id}`)}>
                    <option value="">Select…</option>
                    {q.options?.map((o) => {
                      const left = q.limitPerOption ? q.limitPerOption - (event.optionCounts?.[q.id]?.[o] ?? 0) : null;
                      return (
                        <option key={o} value={o} disabled={left !== null && left <= 0}>
                          {left === null ? o : left <= 0 ? `${o} (full)` : `${o} (${left} ${event.participation === "team" ? (left === 1 ? "team" : "teams") : left === 1 ? "spot" : "spots"} left)`}
                        </option>
                      );
                    })}
                  </select>
                ) : q.type === "textarea" ? (
                  <textarea id={id} rows={3} className="field" {...aria(err)} {...register(`answers.${q.id}`)} />
                ) : (
                  <input id={id} className="field" {...aria(err)} {...register(`answers.${q.id}`)} />
                )}
                <Err msg={err} />
              </div>
            );
          })}
        </fieldset>
      )}

      <div className="space-y-4 border-t border-ivory/10 pt-6">
        <label className="flex items-start gap-3 text-sm text-ivory/80">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#cfa96b]" {...register("consent")} />
          <span>I confirm these details are correct and I have read the event rules and eligibility. My details will be used only to organise ANIMAUX.</span>
        </label>
        <Err msg={e.consent?.message} />

        <AnimatePresence>
          {serverError && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="rounded-xl border border-ember/50 bg-ember/10 px-4 py-3 text-sm text-ivory">
              {serverError}
            </motion.p>
          )}
        </AnimatePresence>

        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full py-4 text-base">
          {isSubmitting ? <><Loader2 size={18} className="animate-spin" /> Registering…</> : <>Confirm registration <Paw className="h-4 w-4" /></>}
        </button>
        <p className="text-center text-xs text-mist">No account needed. Registration closes {deadlineLabel(event, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}.</p>
      </div>
    </form>
  );
}

function Success({ result, event, onClose, onAgain }: { result: Extract<RegisterResult, { ok: true }>; event: PublicEvent; onClose: () => void; onAgain: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.regCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  const digits = event.coordinatorPhone.replace(/\D/g, "");
  const hasPhone = !isPlaceholder(event.coordinatorPhone) && digits.length >= 10;

  return (
    <div className="p-6 text-center sm:p-10">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", damping: 12 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-gold/60 bg-forest">
        <Paw className="h-9 w-9 text-gold" />
      </motion.div>
      <p className="eyebrow mt-6">Investigator badge issued</p>
      <h3 className="display mt-2 text-4xl">You&apos;re on the case.</h3>
      <p className="mt-3 text-ivory/75">Your spot for <strong>{result.eventName}</strong> is confirmed. Keep this registration ID — you&apos;ll need it at the venue.</p>

      <div className="mx-auto mt-6 flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-dashed border-gold/60 bg-night/60 px-5 py-4">
        <span className="font-mono text-xl tracking-[0.15em] text-gold sm:text-2xl" aria-label={`Registration ID ${result.regCode.split("").join(" ")}`}>{result.regCode}</span>
        <button type="button" onClick={copy} className="grid h-9 w-9 place-items-center rounded-full border border-ivory/20 hover:border-gold" aria-label="Copy registration ID">
          {copied ? <Check size={16} className="text-gold" /> : <Copy size={16} />}
        </button>
      </div>
      <p className="mt-4 text-sm text-mist" role="status">
        {result.emailSent ? `A confirmation email is on its way to ${result.email}.` : "Email confirmations aren't switched on yet — please screenshot or note down this ID."}
      </p>

      {(event.whatsappGroup || result.commonGroup) && (
        <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-[#25D366]/40 bg-[#25D366]/10 p-4">
          <p className="text-sm text-ivory/85">Join {event.whatsappGroup && result.commonGroup ? "both WhatsApp groups" : "the WhatsApp group"} for updates, timings and results.</p>
          <div className="mt-3 grid gap-2">
            {event.whatsappGroup && (
              <a href={event.whatsappGroup} target="_blank" rel="noopener noreferrer" className="btn w-full bg-[#25D366] text-[#0b2e17] hover:bg-[#2fe072]">
                <WhatsAppIcon className="h-4 w-4" /> {result.eventName} group
              </a>
            )}
            {result.commonGroup && (
              <a href={result.commonGroup} target="_blank" rel="noopener noreferrer" className="btn w-full border border-[#25D366]/60 text-[#7ee2a6] hover:bg-[#25D366]/15">
                <WhatsAppIcon className="h-4 w-4" /> ANIMAUX’26 common group
              </a>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/schedule" onClick={onClose} className="btn btn-gold"><CalendarDays size={16} /> View schedule</Link>
        <button type="button" onClick={onClose} className="btn btn-primary">Register for another event</button>
        <button type="button" onClick={onAgain} className="btn btn-ghost">Register someone else</button>
      </div>

      <div className="mt-8 border-t border-ivory/10 pt-6 text-sm text-ivory/70">
        <p>Questions? Contact {event.coordinatorName}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {hasPhone && (
            <>
              <a href={telLink(event.coordinatorPhone)} className="tag border-ivory/20 py-1.5 hover:border-gold hover:text-gold"><Phone size={12} /> Call</a>
              <a href={whatsappLink(digits.length === 10 ? `91${digits}` : digits, `Hi, I registered for ${event.name} (${result.regCode}).`)} target="_blank" rel="noopener noreferrer" className="tag border-ivory/20 py-1.5 hover:border-gold hover:text-gold"><WhatsAppIcon className="h-3 w-3" /> WhatsApp</a>
            </>
          )}
          {event.coordinatorEmail && (
            <a href={`mailto:${event.coordinatorEmail}?subject=${encodeURIComponent(`${event.name} — ${result.regCode}`)}`} className="tag border-ivory/20 py-1.5 hover:border-gold hover:text-gold"><Mail size={12} /> Email</a>
          )}
        </div>
      </div>
    </div>
  );
}

export const registerButtonClass = (open: boolean) => cn("btn w-full sm:w-auto", open ? "btn-primary" : "cursor-not-allowed border border-ivory/15 text-mist");

/** Participant photo upload: resized in the browser, then sent straight to storage. */
/** Longer side of an image file, in pixels (0 if it can't be read). */
async function longSide(file: File) {
  try {
    const bmp = await createImageBitmap(file);
    const n = Math.max(bmp.width, bmp.height);
    bmp.close();
    return n;
  } catch {
    return 0;
  }
}

function PhotoUpload({ id, eventId, value, invalid, onChange, minLongSide }: { id: string; eventId: string; value: string; invalid: boolean; onChange: (url: string) => void; minLongSide?: number }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const upload = async (raw: File) => {
    setBusy(true);
    setErr("");
    try {
      let file = raw;
      if (minLongSide) {
        // Competition entries go up at full size: JPEG/PNG, at least minLongSide px, under 10 MB.
        if (!/^image\/(jpeg|png)$/.test(raw.type)) throw new Error("Please choose a JPEG or PNG file.");
        if (raw.size > 10 * 1024 * 1024) throw new Error(`This photo is ${(raw.size / 1048576).toFixed(1)} MB — please export it under 10 MB.`);
        const side = await longSide(raw);
        if (side && side < minLongSide) throw new Error(`This photo is ${side} px on its longer side — it needs at least ${minLongSide} px.`);
      } else {
        // Some phones give no file type (or HEIC): work it out from the file name.
        if (!file.type.startsWith("image/")) {
          const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
          const t = ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif", avif: "image/avif", gif: "image/gif" } as Record<string, string>)[ext] ?? "image/jpeg";
          file = new File([file], file.name || `photo.${ext || "jpg"}`, { type: t });
        }
        // Keep the original whenever it fits; only shrink files over the 25 MB upload limit.
        const MAX = 25 * 1024 * 1024;
        if (file.size > MAX) {
          file = await compressImage(file, 4000, 0.9);
          if (file.size > MAX) file = await compressImage(raw, 3000, 0.85);
          if (file.size > MAX) throw new Error("This photo is too large to upload — please send a smaller copy (under 25 MB).");
        }
      }
      const ticket = await createSubmissionUploadAction(eventId, file.type, file.size);
      if (!ticket.ok) throw new Error(ticket.error);
      if (ticket.mode === "local") {
        const body = new FormData();
        body.append("file", file);
        body.append("eventId", eventId);
        const res = await fetch("/api/upload/submission", { method: "POST", body });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Upload failed");
        onChange(json.url);
      } else {
        const { createClient } = await import("@supabase/supabase-js");
        const sb = createClient(ticket.url, ticket.anonKey, { auth: { persistSession: false } });
        const { error } = await sb.storage.from(ticket.bucket).uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
        if (error) {
          console.error("Photo upload failed", error);
          throw new Error(`Upload failed (${error.message || "network error"}). Check your internet and try again.`);
        }
        onChange(ticket.publicUrl);
      }
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cn("rounded-2xl border border-dashed p-4", invalid ? "border-ember" : "border-ivory/20")}>
      {value ? (
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Your uploaded photograph" className="h-20 w-20 rounded-lg object-cover" />
          <div className="text-sm">
            <p className="flex items-center gap-1.5 text-gold"><Check size={14} /> Photo uploaded</p>
            <label className="mt-1 inline-block cursor-pointer text-xs text-mist underline hover:text-gold">
              Replace photo
              <input type="file" accept={minLongSide ? "image/jpeg,image/png" : "image/*"} className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </label>
          </div>
        </div>
      ) : (
        <label htmlFor={id} className={cn("flex cursor-pointer flex-col items-center gap-2 py-4 text-center text-sm", busy && "pointer-events-none opacity-60")}>
          {busy ? <Loader2 className="animate-spin text-gold" /> : <ImageUp className="text-gold" />}
          <span>{busy ? "Uploading your photo…" : "Tap to choose a photo"}</span>
          <span className="text-xs text-mist">{minLongSide ? `JPEG or PNG · at least ${minLongSide} px on the longer side · under 10 MB` : "JPG, PNG or HEIC · any size"}</span>
          <input id={id} type="file" accept={minLongSide ? "image/jpeg,image/png" : "image/*"} className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </label>
      )}
      {err && <p className="field-error" role="alert">{err}</p>}
    </div>
  );
}
