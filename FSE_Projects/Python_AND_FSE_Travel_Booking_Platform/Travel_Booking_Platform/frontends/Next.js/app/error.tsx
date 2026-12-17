"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-6 py-32 text-center">
      <p className="kicker mb-3">Something went wrong</p>
      <h1 className="display text-4xl">We could not load this page.</h1>
      <button className="btn mt-8" onClick={reset}>Try again</button>
    </div>
  );
}
