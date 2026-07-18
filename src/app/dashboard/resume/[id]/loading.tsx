export default function ResumeLoading() {
  return (
    <div className="min-h-screen bg-[#F0F2F6] font-sans pb-20">
      {/* Top Navigation Bar Skeleton */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse"></div>
            <div>
              <div className="w-48 h-6 bg-slate-200 rounded mb-1 animate-pulse"></div>
              <div className="w-32 h-4 bg-slate-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[700px] p-8 flex gap-8">
          <div className="w-[300px] flex-shrink-0 space-y-4">
             <div className="w-full h-10 bg-slate-100 rounded animate-pulse"></div>
             <div className="w-full h-32 bg-slate-100 rounded animate-pulse"></div>
             <div className="w-full h-32 bg-slate-100 rounded animate-pulse"></div>
          </div>
          <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-8">
             <div className="w-1/2 h-10 bg-slate-200 rounded mx-auto mb-8 animate-pulse"></div>
             <div className="space-y-4">
               <div className="w-full h-4 bg-slate-200 rounded animate-pulse"></div>
               <div className="w-full h-4 bg-slate-200 rounded animate-pulse"></div>
               <div className="w-3/4 h-4 bg-slate-200 rounded animate-pulse"></div>
             </div>
          </div>
        </div>
      </main>
    </div>
  )
}
