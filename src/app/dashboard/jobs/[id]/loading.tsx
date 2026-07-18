export default function JobLoading() {
  return (
    <div className="min-h-screen bg-[#F0F2F6]">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse"></div>
          <div>
            <div className="w-48 h-5 bg-slate-200 rounded mb-1 animate-pulse"></div>
            <div className="w-32 h-4 bg-slate-200 rounded animate-pulse"></div>
          </div>
        </div>
      </header>
      
      <main className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
          {/* Left Panel */}
          <div className="w-full lg:w-1/2 flex flex-col gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 p-6">
              <div className="w-1/3 h-6 bg-slate-200 rounded mb-6 animate-pulse"></div>
              <div className="space-y-4">
                <div className="w-full h-4 bg-slate-100 rounded animate-pulse"></div>
                <div className="w-full h-4 bg-slate-100 rounded animate-pulse"></div>
                <div className="w-5/6 h-4 bg-slate-100 rounded animate-pulse"></div>
                <div className="w-full h-4 bg-slate-100 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
          
          {/* Right Panel */}
          <div className="w-full lg:w-1/2 flex flex-col gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
               <div className="w-1/4 h-6 bg-slate-200 rounded mb-4 animate-pulse"></div>
               <div className="flex gap-2 mb-4">
                 <div className="w-20 h-8 rounded-full bg-slate-100 animate-pulse"></div>
                 <div className="w-24 h-8 rounded-full bg-slate-100 animate-pulse"></div>
               </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 p-6">
               <div className="w-1/4 h-6 bg-slate-200 rounded mb-4 animate-pulse"></div>
               <div className="space-y-4">
                 <div className="w-full h-12 bg-slate-100 rounded animate-pulse"></div>
                 <div className="w-full h-12 bg-slate-100 rounded animate-pulse"></div>
                 <div className="w-full h-12 bg-slate-100 rounded animate-pulse"></div>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
