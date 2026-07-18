export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      {/* Header Skeleton */}
      <header className="border-b border-[#E2E8F0] bg-white px-8 py-5 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#E2E8F0] animate-pulse"></div>
          <div className="w-20 h-5 bg-[#E2E8F0] rounded animate-pulse"></div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#E2E8F0] animate-pulse"></div>
          <div className="w-28 h-8 rounded bg-[#E2E8F0] animate-pulse"></div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-8 py-12">
        <div className="mb-12">
          <div className="w-64 h-8 bg-[#E2E8F0] rounded mb-3 animate-pulse"></div>
          <div className="w-48 h-5 bg-[#E2E8F0] rounded animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
          {/* Action cards skeleton */}
          <div className="col-span-1 lg:col-span-1 flex flex-col gap-3">
            <div className="flex-1 bg-white border border-[#E2E8F0] rounded-xl p-5 h-[160px] animate-pulse"></div>
            <div className="h-[60px] bg-white border border-[#E2E8F0] rounded-xl animate-pulse"></div>
          </div>
          
          {/* Stats skeleton */}
          <div className="col-span-1 lg:col-span-3 grid grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 h-[110px] animate-pulse"></div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 h-[110px] animate-pulse"></div>
            <div className="col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-6 h-[250px] animate-pulse"></div>
          </div>
        </div>
      </main>
    </div>
  )
}
