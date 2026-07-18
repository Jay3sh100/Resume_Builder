"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, FileText, Briefcase, Zap, CheckCircle2 } from "lucide-react"

// ═══════════════════════════════════════════════════════
// Inline Icons & Logos
// ═══════════════════════════════════════════════════════

const SwitchLogo = () => (
  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#111827]">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  </div>
)

// ═══════════════════════════════════════════════════════
// MAIN LANDING PAGE
// ═══════════════════════════════════════════════════════

export default function Home() {
  const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    show: (i: number) => ({
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
    }),
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#111827] selection:bg-[#2563EB] selection:text-white overflow-hidden">
      
      {/* ── NAVIGATION ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#FAFAFA]/80 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SwitchLogo />
            <span className="font-bold text-[16px] tracking-tight" style={{ fontFamily: "var(--font-heading)" }}>
              Switch
            </span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/login" className="text-[14px] font-medium text-[#64748B] hover:text-[#111827] transition-colors px-3 py-2">
              Sign In
            </Link>
            <Link href="/login?mode=register" className="auth-cta-primary h-9 px-5 text-[13px] rounded-lg">
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <main className="flex-1 flex flex-col pt-32 pb-24 px-6 relative">
        {/* Subtle grid background */}
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#111827 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        <div className="max-w-[1200px] mx-auto w-full relative z-10">
          
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            
            {/* Left Copy */}
            <div className="flex-1 text-center lg:text-left max-w-2xl mx-auto lg:mx-0">
              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[12px] font-semibold tracking-wide uppercase mb-6 border border-[#BFDBFE]">
                <Zap className="w-3.5 h-3.5" />
                <span>The Modern Career Workspace</span>
              </motion.div>
              
              <motion.h1 
                variants={fadeUp} initial="hidden" animate="show" custom={2}
                className="text-[48px] md:text-[64px] lg:text-[72px] font-bold tracking-tight leading-[1.05] text-[#111827] mb-6"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                One profile.<br />
                Infinite resumes.
              </motion.h1>
              
              <motion.p 
                variants={fadeUp} initial="hidden" animate="show" custom={3}
                className="text-[16px] md:text-[18px] leading-[1.6] text-[#64748B] mb-10 max-w-[540px] mx-auto lg:mx-0"
              >
                Switch replaces the old way of managing your career. Store your entire work history in the Vault, and generate perfectly tailored, ATS-optimized resumes for any job in seconds.
              </motion.p>
              
              <motion.div 
                variants={fadeUp} initial="hidden" animate="show" custom={4}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
              >
                <Link href="/login?mode=register" className="auth-cta-primary h-12 px-8 text-[15px] rounded-xl w-full sm:w-auto flex items-center justify-center gap-2 group">
                  Build Your Vault
                  <ArrowRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link href="/login" className="h-12 px-8 text-[15px] font-medium text-[#111827] bg-white border border-[#E2E8F0] rounded-xl hover:border-[#CBD5E1] hover:bg-[#F8FAFC] transition-all w-full sm:w-auto flex items-center justify-center">
                  Sign In
                </Link>
              </motion.div>
            </div>

            {/* Right Illustration/Mockup */}
            <motion.div 
              variants={fadeUp} initial="hidden" animate="show" custom={5}
              className="flex-1 w-full max-w-lg lg:max-w-none relative"
            >
              <div className="relative w-full aspect-square md:aspect-[4/3] lg:aspect-square bg-white rounded-3xl border border-[#E2E8F0] shadow-premium overflow-hidden flex flex-col">
                {/* Mockup Header */}
                <div className="h-12 border-b border-[#E2E8F0] bg-[#FAFAFA] flex items-center px-4 gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                  </div>
                  <div className="mx-auto w-32 h-5 bg-white border border-[#E2E8F0] rounded-md" />
                </div>
                {/* Mockup Body */}
                <div className="flex-1 p-6 flex flex-col gap-4 bg-[#F8FAFC]">
                  {/* Job Upload Mock */}
                  <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-sm flex items-center gap-4">
                     <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                       <Briefcase className="w-5 h-5" />
                     </div>
                     <div className="flex-1 space-y-2">
                       <div className="h-4 bg-[#E2E8F0] rounded w-1/3" />
                       <div className="h-3 bg-[#F1F5F9] rounded w-1/2" />
                     </div>
                  </div>
                  {/* Processing Arrow */}
                  <div className="flex justify-center">
                    <div className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#94A3B8]">
                      <ArrowRight className="w-4 h-4 rotate-90" />
                    </div>
                  </div>
                  {/* Resume Mock */}
                  <div className="flex-1 bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-[#10B981] text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> 98% MATCH
                    </div>
                    <div className="h-5 bg-[#E2E8F0] rounded w-1/4 mb-4" />
                    <div className="space-y-2 mb-6">
                      <div className="h-2 bg-[#F1F5F9] rounded w-full" />
                      <div className="h-2 bg-[#F1F5F9] rounded w-[90%]" />
                      <div className="h-2 bg-[#F1F5F9] rounded w-[95%]" />
                    </div>
                    <div className="h-4 bg-[#E2E8F0] rounded w-1/5 mb-3" />
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <div className="w-1 h-full bg-[#E2E8F0] rounded" />
                        <div className="flex-1 space-y-2">
                          <div className="h-2.5 bg-[#F1F5F9] rounded w-1/3" />
                          <div className="h-2 bg-[#F1F5F9] rounded w-full" />
                          <div className="h-2 bg-[#F1F5F9] rounded w-4/5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Element */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-premium flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-[#F0FDF4] flex items-center justify-center text-[#10B981]">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[14px] font-bold text-[#111827]">ATS Optimized</div>
                  <div className="text-[12px] text-[#64748B]">Passed all checks</div>
                </div>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[#E2E8F0] bg-white py-12">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <SwitchLogo />
            <span className="font-bold text-[14px] text-[#111827]" style={{ fontFamily: "var(--font-heading)" }}>Switch</span>
          </div>
          <div className="text-[13px] text-[#64748B]">
            © {new Date().getFullYear()} Switch. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
