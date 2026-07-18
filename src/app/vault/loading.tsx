export default function VaultLoading() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <header className="border-b border-[#E2E8F0] bg-white px-8 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center">
          <div className="w-24 h-5 bg-[#E2E8F0] rounded animate-pulse mr-6"></div>
          <div className="h-4 w-px bg-[#E2E8F0] mr-6"></div>
          <div className="w-32 h-5 bg-[#E2E8F0] rounded animate-pulse"></div>
        </div>
        <div className="w-8 h-8 rounded bg-[#E2E8F0] animate-pulse"></div>
      </header>

      <main className="max-w-[1100px] mx-auto px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-12 w-full">
          {/* Sidebar Stepper */}
          <div className="w-full lg:w-[260px] flex-shrink-0">
            <div className="mb-6 px-3">
              <div className="w-20 h-6 bg-[#E2E8F0] rounded mb-2 animate-pulse"></div>
              <div className="w-full h-8 bg-[#E2E8F0] rounded animate-pulse"></div>
            </div>
            <div className="space-y-2">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="w-full h-10 bg-[#E2E8F0] rounded-lg animate-pulse"></div>
              ))}
            </div>
          </div>
          {/* Main Content Area */}
          <div className="flex-1 bg-white border border-[#E2E8F0] rounded-2xl min-h-[600px] shadow-sm relative overflow-hidden p-8 lg:p-10">
             <div className="w-48 h-8 bg-[#E2E8F0] rounded mb-6 animate-pulse"></div>
             <div className="w-full h-12 bg-[#E2E8F0] rounded mb-4 animate-pulse"></div>
             <div className="w-full h-12 bg-[#E2E8F0] rounded mb-4 animate-pulse"></div>
             <div className="w-3/4 h-12 bg-[#E2E8F0] rounded animate-pulse"></div>
          </div>
        </div>
      </main>
    </div>
  )
}
