"use client";
import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { Field } from "@/components/ui";
import { ageFrom } from "@/lib/format";

const name = z.string().min(2, "Enter the full name").max(120).regex(/^[A-Za-z][A-Za-z .'-]*$/, "Letters, spaces, dots, apostrophes and hyphens only");
const paxSchema = z.object({
  full_name: name,
  age: z.coerce.number({ message: "Enter age" }).int().min(0, "Age must be 0 or more").max(120, "Age must be 120 or less"),
  gender: z.enum(["M", "F", "O"], { message: "Select gender" }),
  preference: z.string().optional(),
  meal_preference: z.string().optional(),
  extra_baggage_kg: z.coerce.number().int().min(0).max(40).optional(),
  label: z.string().optional(),
});
const schema = z.object({
  contact: z.object({ name, email: z.string().email("Enter a valid email"), phone: z.string().regex(/^\+?[0-9]{10,13}$/, "Enter a 10-digit mobile number") }),
  passengers: z.array(paxSchema).min(1),
});
export type PassengerValues = z.infer<typeof schema>;
type Saved = { id: number; full_name: string; gender: "M" | "F" | "O"; date_of_birth: string | null; meal_preference: string | null };

export function PassengerForm({
  labels, kind, onSubmit, submitLabel, busy, defaultAges,
}: {
  labels: string[]; // one per traveller, e.g. "Seat S1-04" or "Adult 1"
  kind: "TRAIN" | "BUS" | "FLIGHT" | "HOTEL";
  onSubmit: (v: PassengerValues) => void | Promise<void>;
  submitLabel: string;
  busy?: boolean;
  defaultAges?: number[];
}) {
  const { user } = useAuth();
  const { data: saved } = useAsync(() => api<Saved[]>("/users/me/passengers"), [], !!user);
  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<PassengerValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: { contact: { name: user?.full_name ?? "", email: user?.email ?? "", phone: user?.phone ?? "" }, passengers: labels.map((label, i) => ({ full_name: "", age: (defaultAges?.[i] ?? 30) as number, gender: "" as never, label, meal_preference: "NONE", extra_baggage_kg: 0, preference: "" })) },
  });
  const { fields } = useFieldArray({ control, name: "passengers" });
  useEffect(() => {
    if (user) {
      setValue("contact.name", user.full_name);
      setValue("contact.email", user.email);
      setValue("contact.phone", user.phone ?? "");
    }
  }, [user, setValue]);

  const fill = (i: number, id: string) => {
    const s = saved?.find((x) => String(x.id) === id);
    if (!s) return;
    setValue(`passengers.${i}.full_name`, s.full_name);
    setValue(`passengers.${i}.gender`, s.gender);
    if (s.date_of_birth) setValue(`passengers.${i}.age`, ageFrom(s.date_of_birth));
    if (s.meal_preference) setValue(`passengers.${i}.meal_preference`, s.meal_preference);
  };

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v))} noValidate className="space-y-12">
      <div>
        <h3 className="display mb-6 text-2xl">{kind === "HOTEL" ? "Guests" : "Travellers"}</h3>
        <div className="space-y-10">
          {fields.map((f, i) => {
            const e = errors.passengers?.[i];
            return (
              <fieldset key={f.id} className="rule pt-6">
                <legend className="mb-4 flex w-full items-center justify-between text-sm">
                  <span className="kicker">{labels[i]}</span>
                  {saved && saved.length > 0 && (
                    <select className="border-b border-line bg-transparent text-xs" defaultValue="" onChange={(ev) => fill(i, ev.target.value)} aria-label="Fill from saved traveller">
                      <option value="">Use a saved traveller…</option>
                      {saved.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
                    </select>
                  )}
                </legend>
                <div className="grid gap-6 md:grid-cols-4">
                  <div className="md:col-span-2"><Field label="Full name" error={e?.full_name?.message}><input className="field" {...register(`passengers.${i}.full_name`)} /></Field></div>
                  <Field label="Age" error={e?.age?.message}><input className="field" type="number" min={0} max={120} {...register(`passengers.${i}.age`)} /></Field>
                  <Field label="Gender" error={e?.gender?.message}>
                    <select className="field" {...register(`passengers.${i}.gender`)}><option value="">Select</option><option value="M">Male</option><option value="F">Female</option><option value="O">Other</option></select>
                  </Field>
                  {(kind === "FLIGHT" || kind === "TRAIN" || kind === "BUS") && (
                    <Field label="Meal">
                      <select className="field" {...register(`passengers.${i}.meal_preference`)}><option value="NONE">No preference</option><option value="VEG">Vegetarian</option><option value="NON_VEG">Non-vegetarian</option><option value="JAIN">Jain</option><option value="VEGAN">Vegan</option></select>
                    </Field>
                  )}
                  {kind === "FLIGHT" && (
                    <Field label="Extra baggage (kg)" hint="Charged by the airline fare rules"><input className="field" type="number" min={0} max={40} step={5} {...register(`passengers.${i}.extra_baggage_kg`)} /></Field>
                  )}
                </div>
              </fieldset>
            );
          })}
        </div>
      </div>
      <div>
        <h3 className="display mb-6 text-2xl">Contact for tickets</h3>
        <div className="grid gap-6 md:grid-cols-3">
          <Field label="Name" error={errors.contact?.name?.message}><input className="field" {...register("contact.name")} /></Field>
          <Field label="Email" error={errors.contact?.email?.message}><input className="field" type="email" {...register("contact.email")} /></Field>
          <Field label="Mobile" error={errors.contact?.phone?.message}><input className="field" inputMode="tel" {...register("contact.phone")} /></Field>
        </div>
      </div>
      <button className="btn" disabled={busy}>{busy ? "Working…" : submitLabel}</button>
    </form>
  );
}

export function toApiPassengers(v: PassengerValues, extra?: (i: number) => Record<string, unknown>) {
  return v.passengers.map((p, i) => ({
    full_name: p.full_name, age: p.age, gender: p.gender, ...(p.preference ? { preference: p.preference } : {}), ...(p.meal_preference && p.meal_preference !== "NONE" ? { meal_preference: p.meal_preference } : {}),
    extra_baggage_kg: p.extra_baggage_kg ?? 0, ...(extra ? extra(i) : {}),
  }));
}
