import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { apiError, post } from '../lib/api'
import { Field, ErrorBox, Spinner } from '../components/ui'
import { Logo } from '../components/Layout'

const pw = z.string().min(8, 'Use at least 8 characters').max(72, 'Max 72 characters').regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number')

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 to-teal-500 p-12 text-white lg:block">
        <Logo light /><div className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-sun-400/30 blur-3xl" />
        <h2 className="mt-24 max-w-md text-5xl font-extrabold leading-tight">Every journey starts with one sign in.</h2><p className="mt-4 max-w-md text-teal-50">Track trips, manage cancellations and refunds, and keep your co-travellers saved.</p>
      </div>
      <div className="grid place-items-center px-4 py-10"><div className="w-full max-w-md"><h1 className="text-3xl font-extrabold">{title}</h1><p className="mb-6 mt-1 text-slate-500">{sub}</p>{children}</div></div>
    </div>
  )
}

export function Login() {
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation() as any
  const [show, setShow] = useState(false); const [err, setErr] = useState<unknown>(null)
  const f = useForm({ resolver: zodResolver(z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(1, 'Enter your password') })) })
  return (
    <Shell title="Welcome back" sub="Sign in to manage your trips.">
      <form className="space-y-4" onSubmit={f.handleSubmit(async (v: any) => { setErr(null); try { await login(v.email, v.password); nav(loc.state?.from ?? '/', { replace: true }) } catch (e) { setErr(e) } })} noValidate>
        {err ? <ErrorBox error={err} /> : null}
        <Field label="Email" error={f.formState.errors.email?.message as string}>{(id) => <div className="relative"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input id={id} type="email" autoComplete="email" className="input !pl-10" {...f.register('email')} /></div>}</Field>
        <Field label="Password" error={f.formState.errors.password?.message as string}>{(id) => <div className="relative"><Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input id={id} type={show ? 'text' : 'password'} autoComplete="current-password" className="input !px-10" {...f.register('password')} /><button type="button" className="absolute right-3 top-2.5 text-slate-400" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>}</Field>
        <button className="btn-primary w-full" disabled={f.formState.isSubmitting}>{f.formState.isSubmitting ? <Spinner /> : 'Sign in'}</button>
        <div className="flex justify-between text-sm"><Link to="/forgot-password" className="font-semibold text-brand-600">Forgot password?</Link><span>New here? <Link to="/register" className="font-semibold text-brand-600">Create account</Link></span></div>
      </form>
    </Shell>
  )
}

export function Register() {
  const { register: reg } = useAuth(); const nav = useNavigate(); const [err, setErr] = useState<unknown>(null)
  const schema = z.object({ full_name: z.string().min(2, 'Enter your full name').regex(/^[A-Za-z][A-Za-z .'-]*$/, 'Letters, spaces, apostrophes, dots and hyphens only'), email: z.string().email('Enter a valid email'), phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number').optional().or(z.literal('')), password: pw, confirm: z.string() }).refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })
  const f = useForm({ resolver: zodResolver(schema) })
  const fieldErr = apiError(err).fields
  return (
    <Shell title="Create your account" sub="Free forever. Book in minutes.">
      <form className="space-y-4" noValidate onSubmit={f.handleSubmit(async (v: any) => { setErr(null); try { await reg({ email: v.email, password: v.password, full_name: v.full_name, phone: v.phone || undefined }); nav('/') } catch (e) { setErr(e) } })}>
        {err ? <ErrorBox error={err} /> : null}
        <Field label="Full name" error={(f.formState.errors.full_name?.message as string) ?? fieldErr.full_name}>{(id) => <div className="relative"><User className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input id={id} className="input !pl-10" autoComplete="name" {...f.register('full_name')} /></div>}</Field>
        <Field label="Email" error={(f.formState.errors.email?.message as string) ?? fieldErr.email}>{(id) => <input id={id} type="email" className="input" autoComplete="email" {...f.register('email')} />}</Field>
        <Field label="Mobile (optional)" error={f.formState.errors.phone?.message as string}>{(id) => <div className="relative"><Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input id={id} inputMode="numeric" className="input !pl-10" {...f.register('phone')} /></div>}</Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" error={(f.formState.errors.password?.message as string) ?? fieldErr.password}>{(id) => <input id={id} type="password" className="input" autoComplete="new-password" {...f.register('password')} />}</Field>
          <Field label="Confirm" error={f.formState.errors.confirm?.message as string}>{(id) => <input id={id} type="password" className="input" autoComplete="new-password" {...f.register('confirm')} />}</Field>
        </div>
        <button className="btn-accent w-full" disabled={f.formState.isSubmitting}>{f.formState.isSubmitting ? <Spinner /> : 'Create account'}</button>
        <p className="text-center text-sm">Already registered? <Link to="/login" className="font-semibold text-brand-600">Sign in</Link></p>
      </form>
    </Shell>
  )
}

export function ForgotPassword() {
  const [done, setDone] = useState(false); const [err, setErr] = useState<unknown>(null)
  const f = useForm({ resolver: zodResolver(z.object({ email: z.string().email('Enter a valid email') })) })
  return (
    <Shell title="Reset your password" sub="We'll email you a reset link if the account exists.">
      {done ? <div className="card p-5 text-sm">If an account exists for that email, a reset link is on its way. <Link to="/login" className="font-semibold text-brand-600">Back to sign in</Link></div> : (
        <form className="space-y-4" noValidate onSubmit={f.handleSubmit(async (v: any) => { try { await post('/auth/forgot-password', v); setDone(true) } catch (e) { setErr(e) } })}>
          {err ? <ErrorBox error={err} /> : null}
          <Field label="Email" error={f.formState.errors.email?.message as string}>{(id) => <input id={id} type="email" className="input" {...f.register('email')} />}</Field>
          <button className="btn-primary w-full" disabled={f.formState.isSubmitting}>Send reset link</button>
        </form>
      )}
    </Shell>
  )
}
