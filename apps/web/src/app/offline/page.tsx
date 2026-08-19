export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="text-5xl">📡</span>
      <h1 className="text-2xl font-bold">You&apos;re offline</h1>
      <p className="max-w-sm text-zinc-500">
        Billing and cached data still work. We&apos;ll sync automatically when you&apos;re back online.
      </p>
      <a
        href="/dashboard"
        className="mt-4 rounded-xl bg-zinc-900 px-6 py-3 text-sm font-medium text-white"
      >
        Go to Dashboard
      </a>
    </div>
  );
}
