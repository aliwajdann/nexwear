'use client';

export default function CollectionError({ reset }: { reset: () => void }) {
  return <div className="space-y-4 px-gutter pb-section" role="alert">
    <p>Collections could not be loaded.</p>
    <button type="button" className="underline" onClick={reset}>Try again</button>
  </div>;
}
