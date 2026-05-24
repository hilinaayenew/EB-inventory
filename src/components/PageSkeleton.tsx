export function DetailPageSkeleton() {
  return (
    <div className="animate-pulse space-y-6 pt-4">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="aspect-[4/3] rounded-xl bg-surface-muted lg:aspect-square" />
          <div className="space-y-4">
            <div className="flex gap-8">
              <div className="h-14 w-24 rounded-lg bg-surface-muted" />
              <div className="h-14 w-24 rounded-lg bg-surface-muted" />
              <div className="h-10 w-32 rounded-lg bg-surface-muted" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-surface-muted" />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-4 h-5 w-40 rounded bg-surface-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-surface-muted" />
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-surface shadow-sm">
        <div className="border-b border-border px-6 py-4">
          <div className="h-5 w-32 rounded bg-surface-muted" />
        </div>
        <div className="flex flex-col items-center py-14">
          <div className="mb-4 h-14 w-14 rounded-2xl bg-surface-muted" />
          <div className="h-4 w-48 rounded bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}

export function FormPageSkeleton() {
  return (
    <div className="mx-auto max-w-lg animate-pulse pt-4">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-6 h-7 w-40 rounded-lg bg-surface-muted" />
        <div className="mb-4 h-4 w-56 rounded bg-surface-muted" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 rounded-lg bg-surface-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}
