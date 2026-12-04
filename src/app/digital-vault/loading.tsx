export default function DigitalVaultLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 animate-pulse">
      {/* Hero Skeleton */}
      <section className="border-b border-[#E2E8F0] bg-white pt-10 pb-14">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-7 w-64 rounded-full bg-slate-200/80" />
            <div className="h-12 w-full max-w-xl rounded-2xl bg-slate-200/80" />
            <div className="h-5 w-full max-w-lg rounded-xl bg-slate-100" />
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="h-12 rounded-2xl bg-slate-100" />
              <div className="h-12 rounded-2xl bg-slate-100" />
              <div className="h-12 rounded-2xl bg-slate-100" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/11] w-full rounded-3xl bg-slate-100 border border-[#E2E8F0]" />
          </div>
        </div>
      </section>

      {/* Catalog Grid Skeleton */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-10">
        <div className="h-24 w-full rounded-3xl bg-white border border-[#E2E8F0] mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-[420px] rounded-[24px] bg-white border border-[#E2E8F0] p-4 space-y-4"
            >
              <div className="aspect-[16/10] w-full rounded-xl bg-slate-100" />
              <div className="h-5 w-3/4 rounded-lg bg-slate-200/80" />
              <div className="h-4 w-full rounded-lg bg-slate-100" />
              <div className="h-10 w-full rounded-xl bg-slate-100 mt-auto" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
