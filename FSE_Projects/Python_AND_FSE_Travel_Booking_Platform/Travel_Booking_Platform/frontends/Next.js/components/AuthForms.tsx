"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/lib/auth";
import { api, ApiError } from "@/lib/api";
import { ErrorNote, Field } from "@/components/ui";

const pw = z.string().min(8, "At least 8 characters").max(72).regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a digit");

function Split({ title, kicker, children, foot }: { title: string; kicker: string; children: React.ReactNode; foot?: React.ReactNode }) {
  return (
    <div className="grid min-h-[75vh] md:grid-cols-2">
      <div className="pattern-a hidden items-end p-12 text-[#f3ecdd] md:flex">
        <p className="display max-w-sm text-4xl leading-tight">“The world is a book, and those who do not travel read only one page.”</p>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-6 py-16">
        <p className="kicker mb-3">{kicker}</p>
        <h1 className="display mb-8 text-4xl">{title}</h1>
        {children}
        {foot && <p className="mt-8 text-sm text-mute">{foot}</p>}
      </div>
    </div>
  );
}

const loginSchema = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(1, "Enter your password") });
function LoginInner() {
  const { login } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next") || "/bookings";
  const [error, setError] = useState<ApiError | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
  return (
    <Split title="Welcome back" kicker="Sign in" foot={<>New here? <Link className="text-gold underline" href="/register">Create an account</Link> · <Link className="underline" href="/forgot-password">Forgot password?</Link></>}>
      <form className="space-y-6" onSubmit={handleSubmit(async (v) => { setError(null); try { await login(v.email, v.password); router.replace(next.startsWith("/") ? next : "/bookings"); } catch (e) { setError(e as ApiError); } })} noValidate>
        <Field label="Email" error={errors.email?.message}><input className="field" type="email" autoComplete="email" {...register("email")} /></Field>
        <Field label="Password" error={errors.password?.message}><input className="field" type="password" autoComplete="current-password" {...register("password")} /></Field>
        <ErrorNote error={error} />
        <button className="btn w-full" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</button>
      </form>
    </Split>
  );
}
export const LoginForm = () => <Suspense><LoginInner /></Suspense>;

const regSchema = z.object({ full_name: z.string().min(2, "Enter your full name").max(120).regex(/^[A-Za-z][A-Za-z .'-]*$/, "Letters, spaces, dots, apostrophes and hyphens only"), email: z.string().email("Enter a valid email"), phone: z.string().regex(/^\+?[0-9]{10,13}$/, "Enter a 10-digit mobile number"), password: pw, confirm: z.string() }).refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });
export function RegisterForm() {
  const { register: signup, login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<ApiError | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof regSchema>>({ resolver: zodResolver(regSchema) });
  return (
    <Split title="Begin your journey" kicker="Create account" foot={<>Already a member? <Link className="text-gold underline" href="/login">Sign in</Link></>}>
      <form className="space-y-6" noValidate onSubmit={handleSubmit(async (v) => { setError(null); try { await signup({ email: v.email, password: v.password, full_name: v.full_name, phone: v.phone }); await login(v.email, v.password); router.replace("/bookings"); } catch (e) { setError(e as ApiError); } })}>
        <Field label="Full name" error={errors.full_name?.message}><input className="field" autoComplete="name" {...register("full_name")} /></Field>
        <Field label="Email" error={errors.email?.message}><input className="field" type="email" autoComplete="email" {...register("email")} /></Field>
        <Field label="Mobile" error={errors.phone?.message}><input className="field" inputMode="tel" autoComplete="tel" {...register("phone")} /></Field>
        <Field label="Password" error={errors.password?.message} hint="8+ characters with a letter and a digit"><input className="field" type="password" autoComplete="new-password" {...register("password")} /></Field>
        <Field label="Confirm password" error={errors.confirm?.message}><input className="field" type="password" autoComplete="new-password" {...register("confirm")} /></Field>
        <ErrorNote error={error} />
        <button className="btn w-full" disabled={isSubmitting}>{isSubmitting ? "Creating…" : "Create account"}</button>
      </form>
    </Split>
  );
}

export function ForgotForm() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({ resolver: zodResolver(z.object({ email: z.string().email("Enter a valid email") })) });
  return (
    <Split title="Reset your password" kicker="Account recovery" foot={<Link className="underline" href="/login">Back to sign in</Link>}>
      {done ? <p className="text-sm">If that address belongs to an account, a reset link has been sent. Check your inbox.</p> : (
        <form className="space-y-6" noValidate onSubmit={handleSubmit(async (v) => { setError(null); try { await api("/auth/forgot-password", { body: v, auth: false }); setDone(true); } catch (e) { setError(e as ApiError); } })}>
          <Field label="Email" error={errors.email?.message}><input className="field" type="email" {...register("email")} /></Field>
          <ErrorNote error={error} />
          <button className="btn w-full" disabled={isSubmitting}>Send reset link</button>
        </form>
      )}
    </Split>
  );
}

function ResetInner() {
  const token = useSearchParams().get("token") ?? "";
  const router = useRouter();
  const [error, setError] = useState<ApiError | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ password: string }>({ resolver: zodResolver(z.object({ password: pw })) });
  return (
    <Split title="Choose a new password" kicker="Account recovery">
      <form className="space-y-6" noValidate onSubmit={handleSubmit(async (v) => { setError(null); try { await api("/auth/reset-password", { body: { token, new_password: v.password }, auth: false }); router.replace("/login"); } catch (e) { setError(e as ApiError); } })}>
        <Field label="New password" error={errors.password?.message}><input className="field" type="password" {...register("password")} /></Field>
        {!token && <ErrorNote error="This reset link is missing its token." />}
        <ErrorNote error={error} />
        <button className="btn w-full" disabled={isSubmitting || !token}>Update password</button>
      </form>
    </Split>
  );
}
export const ResetForm = () => <Suspense><ResetInner /></Suspense>;
