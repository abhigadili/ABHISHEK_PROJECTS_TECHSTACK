import { Link } from 'react-router-dom'
export default function NotFound({ forbidden }: { forbidden?: boolean }) {
  return <div className="mx-auto max-w-lg px-4 py-24 text-center"><p className="text-7xl font-extrabold text-brand-600">{forbidden ? '403' : '404'}</p><h1 className="mt-2 text-2xl font-extrabold">{forbidden ? 'You do not have access to this page' : 'This page took a detour'}</h1><p className="mt-1 text-slate-500">{forbidden ? 'Ask an administrator if you need this permission.' : 'The page you are looking for does not exist.'}</p><Link to="/" className="btn-primary mt-6">Back to home</Link></div>
}
