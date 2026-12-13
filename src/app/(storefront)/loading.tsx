export default function StorefrontLoading() {
  return (
    <div role="status" aria-label="Loading page" aria-busy="true" className="flex min-h-screen items-start justify-center">
      <div aria-hidden="true" className="size-10 rounded-full border-4 border-brand border-t-transparent motion-safe:animate-spin" />
    </div>
  );
}
