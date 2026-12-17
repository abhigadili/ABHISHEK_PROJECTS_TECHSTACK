import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-32 text-center">
      <p className="kicker mb-3">404</p>
      <h1 className="display text-5xl">This page has wandered off.</h1>
      <p className="mt-4 text-mute">The page you are looking for does not exist.</p>
      <Link href="/" className="btn mt-8">Return home</Link>
    </div>
  );
}
