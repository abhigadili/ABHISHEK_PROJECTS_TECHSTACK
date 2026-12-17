"use client";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, ApiError, API_BASE } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useAsync } from "@/lib/hooks";
import { ErrorNote, Field, Guard, Section, Spinner } from "@/components/ui";

type Profile = { user: { full_name: string; phone: string | null; email: string; profile_picture_url: string | null }; date_of_birth: string | null; gender: string | null; nationality: string | null; city: string | null; travel_preferences: Record<string, string> };
type Saved = { id: number; full_name: string; gender: string; relation: string | null; meal_preference: string | null };
const nm = z.string().min(2, "Enter the full name").max(120).regex(/^[A-Za-z][A-Za-z .'-]*$/, "Letters, spaces, dots, apostrophes and hyphens only");

function ProfileForm({ p, reload }: { p: Profile; reload: () => void }) {
  const { reload: reloadUser } = useAuth();
  const s = z.object({ full_name: nm, phone: z.string().regex(/^\+?[0-9]{10,13}$/, "Enter a 10-digit mobile number"), date_of_birth: z.string().optional(), gender: z.string().optional(), city: z.string().max(80).optional(), nationality: z.string().max(60).optional() });
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<z.infer<typeof s>>({ resolver: zodResolver(s), defaultValues: { full_name: p.user.full_name, phone: p.user.phone ?? "", date_of_birth: p.date_of_birth ?? "", gender: p.gender ?? "", city: p.city ?? "", nationality: p.nationality ?? "" } });
  const [msg, setMsg] = useState<string | ApiError>("");
  return (
    <form className="grid gap-6 md:grid-cols-2" noValidate onSubmit={handleSubmit(async (v) => { setMsg(""); try { await api("/users/me", { method: "PUT", body: { ...v, date_of_birth: v.date_of_birth || null, gender: v.gender || null, city: v.city || null, nationality: v.nationality || null } }); await reloadUser(); reload(); setMsg("Profile saved."); } catch (e) { setMsg(e as ApiError); } })}>
      <Field label="Full name" error={errors.full_name?.message}><input className="field" {...register("full_name")} /></Field>
      <Field label="Mobile" error={errors.phone?.message}><input className="field" {...register("phone")} /></Field>
      <Field label="Date of birth"><input className="field" type="date" {...register("date_of_birth")} /></Field>
      <Field label="Gender"><select className="field" {...register("gender")}><option value="">—</option><option value="M">Male</option><option value="F">Female</option><option value="O">Other</option></select></Field>
      <Field label="City"><input className="field" {...register("city")} /></Field>
      <Field label="Nationality"><input className="field" {...register("nationality")} /></Field>
      <div className="md:col-span-2"><button className="btn" disabled={isSubmitting || !isDirty}>Save profile</button>{typeof msg === "string" ? <span className="ml-4 text-sm text-ok">{msg}</span> : <ErrorNote error={msg} />}</div>
    </form>
  );
}

function Picture({ url, reload }: { url: string | null; reload: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const { reload: reloadUser } = useAuth();
  const [err, setErr] = useState<ApiError | string | null>(null);
  const upload = async (f: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setErr("Choose a JPEG, PNG or WebP image.");
    if (f.size > 3 * 1024 * 1024) return setErr("Image must be 3 MB or smaller.");
    setErr(null);
    const fd = new FormData();
    fd.append("file", f);
    try { await api("/users/me/profile-picture", { form: fd }); await reloadUser(); reload(); } catch (e) { setErr(e as ApiError); }
  };
  const src = url ? (url.startsWith("http") ? url : API_BASE.replace(/\/api\/v1$/, "") + url) : null;
  return (
    <div className="flex items-center gap-6">
      {src ? <img src={src} alt="Profile" className="h-24 w-24 rounded-full object-cover" /> : <div className="pattern-a h-24 w-24 rounded-full" />}
      <div><input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <button className="btn btn-ghost btn-sm" onClick={() => ref.current?.click()}>Upload picture</button>
        {url && <button className="ml-3 text-sm underline" onClick={async () => { await api("/users/me/profile-picture", { method: "DELETE" }); await reloadUser(); reload(); }}>Remove</button>}
        <ErrorNote error={err} /></div>
    </div>
  );
}

function Travellers() {
  const { data, reload } = useAsync(() => api<Saved[]>("/users/me/passengers"), []);
  const s = z.object({ full_name: nm, gender: z.enum(["M", "F", "O"], { message: "Select gender" }), relation: z.string().max(30).optional() });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.infer<typeof s>>({ resolver: zodResolver(s) });
  const [err, setErr] = useState<ApiError | null>(null);
  return (
    <div>
      <ul>{data?.map((p) => <li key={p.id} className="rule flex justify-between py-3 text-sm"><span>{p.full_name} <span className="text-mute">· {p.gender}{p.relation ? ` · ${p.relation}` : ""}</span></span><button className="underline" onClick={async () => { await api(`/users/me/passengers/${p.id}`, { method: "DELETE" }); reload(); }}>Remove</button></li>)}</ul>
      {data?.length === 0 && <p className="text-sm text-mute">No saved travellers yet.</p>}
      <form className="mt-6 grid gap-6 md:grid-cols-4" noValidate onSubmit={handleSubmit(async (v) => { setErr(null); try { await api("/users/me/passengers", { body: { kind: "PASSENGER", ...v, relation: v.relation || null } }); reset(); reload(); } catch (e) { setErr(e as ApiError); } })}>
        <div className="md:col-span-2"><Field label="Full name" error={errors.full_name?.message}><input className="field" {...register("full_name")} /></Field></div>
        <Field label="Gender" error={errors.gender?.message}><select className="field" {...register("gender")}><option value="">Select</option><option value="M">Male</option><option value="F">Female</option><option value="O">Other</option></select></Field>
        <Field label="Relation"><input className="field" {...register("relation")} /></Field>
        <div className="md:col-span-4"><ErrorNote error={err} /><button className="btn btn-sm" disabled={isSubmitting}>Add traveller</button></div>
      </form>
    </div>
  );
}

function Password() {
  const s = z.object({ current_password: z.string().min(1, "Required"), new_password: z.string().min(8, "At least 8 characters").regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a digit") });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.infer<typeof s>>({ resolver: zodResolver(s) });
  const [msg, setMsg] = useState<string | ApiError>("");
  return (
    <form className="grid max-w-xl gap-6 md:grid-cols-2" noValidate onSubmit={handleSubmit(async (v) => { setMsg(""); try { await api("/auth/change-password", { body: v }); reset(); setMsg("Password updated."); } catch (e) { setMsg(e as ApiError); } })}>
      <Field label="Current password" error={errors.current_password?.message}><input className="field" type="password" autoComplete="current-password" {...register("current_password")} /></Field>
      <Field label="New password" error={errors.new_password?.message}><input className="field" type="password" autoComplete="new-password" {...register("new_password")} /></Field>
      <div className="md:col-span-2"><button className="btn btn-sm" disabled={isSubmitting}>Change password</button>{typeof msg === "string" ? <span className="ml-4 text-sm text-ok">{msg}</span> : <ErrorNote error={msg} />}</div>
    </form>
  );
}

function Inner() {
  const { data, loading, error, reload } = useAsync(() => api<Profile>("/users/me"), []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorNote error={error} retry={reload} />;
  return (
    <Section kicker="Account" title="Profile">
      <Picture url={data.user.profile_picture_url} reload={reload} />
      <h2 className="display mb-6 mt-14 text-3xl">Personal details</h2><ProfileForm p={data} reload={reload} />
      <h2 className="display mb-6 mt-14 text-3xl">Saved travellers</h2><Travellers />
      <h2 className="display mb-6 mt-14 text-3xl">Security</h2><Password />
    </Section>
  );
}
export const ProfilePage = () => <Guard><Inner /></Guard>;
