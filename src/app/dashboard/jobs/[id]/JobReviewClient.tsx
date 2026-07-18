"use client"

import { useState, useEffect } from "react"
import { generateOptimizationPlan } from "@/app/actions/resume"
import { useRouter } from "next/navigation"
import { ArrowLeft, Sparkles, Building2, Briefcase, Code, Loader2, ArrowRight } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"

export function JobReviewClient({ job }: { job: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [loadingTime, setLoadingTime] = useState(0)
  const [error, setError] = useState("")

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (loading) {
      interval = setInterval(() => {
        setLoadingTime((prev) => prev + 1)
      }, 1000)
    } else {
      setLoadingTime(0)
    }
    return () => clearInterval(interval)
  }, [loading])

  const handleGenerate = async () => {
    setLoading(true)
    setError("")
    
    try {
      const result = await generateOptimizationPlan(job.id) as { error?: string, success?: boolean, id?: string }
      if (result.error) {
        setError(result.error)
        setLoading(false)
      } else if (result.success && result.id) {
        router.push(`/dashboard/plan/${result.id}`)
      }
    } catch (e: any) {
      setError(e.message || "An unexpected error occurred.")
      setLoading(false)
    }
  }

  let buttonText = "Create AI Optimization Plan"
  if (loading) {
    if (loadingTime < 15) buttonText = "AI is analyzing your profile..."
    else if (loadingTime < 30) buttonText = "Still working... creating optimization plan..."
    else buttonText = "This is taking longer than usual... hang tight!"
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-sans pb-20 animate-fade-in">
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-8 h-[60px] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-[#64748B] hover:text-[#111827] flex items-center gap-2 text-[14px] font-medium transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Dashboard
            </Link>
            <div className="h-4 w-px bg-[#E2E8F0]"></div>
            <h1 className="text-[14px] font-semibold text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>
              Job Parser
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-8 py-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Parsed Job Description */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-8">
              
              <div className="mb-8 pb-8 border-b border-[#F1F5F9]">
                <h2 className="text-[28px] font-bold text-[#111827] flex items-center gap-2 mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                  <Briefcase className="w-6 h-6 text-[#2563EB]" />
                  {job.title}
                </h2>
                {job.company && (
                  <p className="text-[16px] text-[#64748B] flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#94A3B8]" />
                    {job.company}
                  </p>
                )}
              </div>

              <div className="grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-4 flex items-center gap-2">
                    <Code className="w-4 h-4" />
                    Required Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skills && job.skills.length > 0 ? (
                      job.skills.map((skill: string, i: number) => (
                        <span key={i} className="px-3 py-1 bg-[#EFF6FF] text-[#2563EB] text-[13px] font-medium rounded-full border border-[#DBEAFE]">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-[13px] text-[#64748B] italic">No specific skills extracted.</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    ATS Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {job.keywords && job.keywords.length > 0 ? (
                      job.keywords.map((keyword: string, i: number) => (
                        <span key={i} className="px-3 py-1 bg-[#F8FAFC] text-[#475569] text-[13px] font-medium rounded-full border border-[#E2E8F0]">
                          {keyword}
                        </span>
                      ))
                    ) : (
                      <p className="text-[13px] text-[#64748B] italic">No specific keywords extracted.</p>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: AI Matching Engine & Preview Setup */}
          <div className="lg:col-span-4 space-y-6">
            
            <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-6 sticky top-24">
              
              <div className="text-center mb-8">
                <div className="w-12 h-12 bg-[#F1F5F9] rounded-xl flex items-center justify-center mx-auto mb-4 relative">
                   <Sparkles className="w-6 h-6 text-[#2563EB]" />
                   {loading && (
                     <motion.div 
                       className="absolute inset-0 border-2 border-[#2563EB] rounded-xl"
                       animate={{ scale: [1, 1.2, 1], opacity: [1, 0, 1] }}
                       transition={{ duration: 1.5, repeat: Infinity }}
                     />
                   )}
                </div>
                <h3 className="text-[18px] font-bold text-[#111827] mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                  AI Match Engine
                </h3>
                <p className="text-[13px] text-[#64748B] leading-relaxed">
                  Switch will align your Career Vault history against these {job.keywords?.length || 0} extracted requirements.
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-xl text-[13px] font-medium bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]">
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={loading}
                className={`w-full h-12 rounded-xl text-[14px] font-medium flex items-center justify-center gap-2 transition-all ${
                  loading 
                    ? "bg-[#111827] text-white opacity-90 cursor-wait" 
                    : "bg-[#111827] text-white hover:bg-[#1f2937] hover:shadow-premium shadow-sm"
                }`}
              >
                {loading ? (
                  <>
                    <svg className="auth-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    <span>{buttonText}</span>
                  </>
                ) : (
                  <>
                    <span>Generate Resume</span>
                    <ArrowRight className="w-4 h-4 opacity-70" />
                  </>
                )}
              </button>
              
              <div className="mt-4 pt-4 border-t border-[#F1F5F9] text-center">
                 <p className="text-[12px] text-[#94A3B8]">
                   Consumes ~2,500 tokens
                 </p>
              </div>

            </div>
          </div>
          
        </div>
      </main>
    </div>
  )
}
