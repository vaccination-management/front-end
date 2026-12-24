export function PageLoading({ framed = false }: { framed?: boolean }) {
  const bar = "animate-pulse rounded-lg bg-slate-200/70";
  return (
    <div
      className={framed ? "mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8" : "mx-auto w-full max-w-7xl space-y-6"}
      role="status"
      aria-label="Đang tải"
    >
      <div className="space-y-2">
        <div className={`${bar} h-7 w-64`} />
        <div className={`${bar} h-4 w-96 max-w-full`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${bar} h-28 rounded-2xl`} />
        ))}
      </div>
      <div className={`${bar} h-72 rounded-2xl`} />
      <span className="sr-only">Đang tải...</span>
    </div>
  );
}
