"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { login, signup, resetPassword, loginWithGoogle } from "../actions/auth"
import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Mail, Lock, Eye, EyeOff, CheckCircle2, FileText, ArrowRight } from "lucide-react"
import "./auth.css"

// ═══════════════════════════════════════════════════════
// Schema
// ═══════════════════════════════════════════════════════

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

// ═══════════════════════════════════════════════════════
// Inline Icons
// ═══════════════════════════════════════════════════════

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18A11.97 11.97 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
)

const SwitchLogo = () => (
  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#111827]">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  </div>
)

// ═══════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════

function AuthContent() {
  const searchParams = useSearchParams()
  const errorMsg = searchParams.get("error")

  const [mode, setMode] = useState<"login" | "register" | "reset">("login")
  const [message, setMessage] = useState(errorMsg || "")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const form = useForm<z.infer<typeof authSchema>>({ resolver: zodResolver(authSchema) })

  async function onSubmit(values: z.infer<typeof authSchema>) {
    setLoading(true)
    setMessage("")
    const fd = new FormData()
    fd.append("email", values.email)
    fd.append("password", values.password)
    if (mode === "register") fd.append("name", values.email.split("@")[0])

    try {
      let result: any
      if (mode === "login") result = await login(fd)
      else if (mode === "register") result = await signup(fd)
      else result = await resetPassword(fd)

      if (result?.error) setMessage(result.error)
      else if (result && "success" in result) setMessage((result as { success: string }).success)
    } catch {
      setMessage("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  function switchMode(to: "login" | "register" | "reset") {
    setMode(to)
    setMessage("")
    form.reset()
  }

  if (!mounted) return null

  // ── Animation variants ──
  const fadeUp: any = {
    hidden: { opacity: 0, y: 12 },
    show: (i: number) => ({
      opacity: 1, y: 0,
      transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" },
    }),
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAFAFA]">

      {/* ═══════════════════════════════════════════════
           LEFT PANEL — 50%
           ═══════════════════════════════════════════════ */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#FAFAFA] border-r border-[#E2E8F0] auth-dot-grid">
        <div className="relative z-10 flex flex-col justify-between w-full h-full px-16 py-12">
          
          {/* Top — Logo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="flex items-center gap-3"
          >
            <SwitchLogo />
            <span className="text-[#111827] font-bold text-[16px] tracking-tight" style={{ fontFamily: "var(--font-heading)" }}>
              Switch
            </span>
          </motion.div>

          {/* Middle — Hero + Minimal Cards */}
          <div className="flex-1 flex flex-col justify-center items-start max-w-[540px]">
            <motion.h1
              variants={fadeUp} initial="hidden" animate="show" custom={1}
              className="text-[44px] xl:text-[56px] font-bold tracking-tight leading-[1.05] mb-6 text-[#111827]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              One profile.<br />
              Infinite resumes.
            </motion.h1>

            <motion.p
              variants={fadeUp} initial="hidden" animate="show" custom={2}
              className="text-[16px] leading-[1.6] mb-10 text-[#64748B]"
            >
              Switch acts as your career workspace. Store your history, parse any job description, and instantly generate a perfectly tailored resume designed to pass ATS filters.
            </motion.p>

            {/* Premium Workflow Illustration */}
            <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="w-full space-y-4">
              <div className="glass-workflow-card p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#111827]/5 flex items-center justify-center text-[#111827]">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-[#111827] mb-0.5">Career Vault Maintained</div>
                  <div className="text-[12px] text-[#64748B]">Your complete history is securely stored.</div>
                </div>
              </div>
              <div className="flex justify-start pl-9 opacity-40">
                <div className="h-6 w-0.5 bg-[#111827]"></div>
              </div>
              <div className="glass-workflow-card p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#2563EB]/10 flex items-center justify-center text-[#2563EB]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-[#111827] mb-0.5">Resume Tailored</div>
                  <div className="text-[12px] text-[#64748B]">Matched with 94% ATS compatibility.</div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bottom — Badges */}
          <motion.div
            variants={fadeUp} initial="hidden" animate="show" custom={4}
            className="flex items-center gap-4"
          >
            <span className="text-[12px] font-medium text-[#64748B]">Loved by professionals at</span>
            <div className="flex gap-4 opacity-50 grayscale">
              {/* Mock logos text */}
              <span className="font-bold text-[#111827]">Google</span>
              <span className="font-bold text-[#111827]">Stripe</span>
              <span className="font-bold text-[#111827]">Apple</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
           RIGHT PANEL — 50%
           ═══════════════════════════════════════════════ */}
      {/* Mobile Hero */}
      <div className="lg:hidden text-center px-6 pt-12 pb-6 bg-[#FAFAFA]">
        <div className="flex items-center justify-center gap-2 mb-6">
          <SwitchLogo />
          <span className="text-[#111827] font-bold text-[15px] tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>Switch</span>
        </div>
        <h1 className="text-[32px] font-bold tracking-tight leading-[1.1] mb-3 text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>
          One profile.<br />Infinite resumes.
        </h1>
        <p className="text-[14px] leading-[1.6] max-w-[360px] mx-auto text-[#64748B]">
          Generate ATS-optimized resumes tailored to every opportunity instantly.
        </p>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center relative min-h-[80vh] lg:min-h-screen px-6 py-8 lg:py-0 bg-white lg:bg-transparent">
        
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="auth-form-card w-full max-w-[420px] p-8 xl:p-10 relative z-10"
        >
          {/* Heading */}
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mb-8"
            >
              <h2 className="text-[24px] font-bold tracking-tight mb-2 text-[#111827]" style={{ fontFamily: "var(--font-heading)" }}>
                {mode === "login" ? "Sign in to Switch" : mode === "register" ? "Create your account" : "Reset password"}
              </h2>
              <p className="text-[14px] text-[#64748B]">
                {mode === "login"
                  ? "Welcome back. Let's build your career."
                  : mode === "register"
                  ? "Start generating tailored resumes today."
                  : "Enter your email to receive a reset link."}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Message */}
          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className={`mb-6 px-4 py-3 rounded-xl text-[13px] font-medium border overflow-hidden ${
                  message.toLowerCase().includes("error") || message.toLowerCase().includes("fail") || message.toLowerCase().includes("unexpected") || message.toLowerCase().includes("invalid")
                    ? "bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]"
                    : "bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]"
                }`}
              >
                {message}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-[13px] font-medium mb-1.5 text-[#111827]">
                Email
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  {...form.register("email")}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className="auth-field w-full pl-9 pr-4 text-[14px]"
                  aria-label="Email address"
                />
              </div>
            </div>

            {/* Password */}
            {mode !== "reset" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[13px] font-medium text-[#111827]">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("reset")}
                      className="text-[12px] font-medium text-[#64748B] hover:text-[#2563EB] transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    {...form.register("password")}
                    placeholder="••••••••"
                    autoComplete={mode === "register" ? "new-password" : "current-password"}
                    className="auth-field w-full pl-9 pr-10 text-[14px]"
                    aria-label="Password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#111827] transition-colors"
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="auth-cta-primary w-full text-[14px] font-medium flex items-center justify-center gap-2"
              >
                {loading ? (
                  <svg className="auth-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                ) : (
                  <>
                    {mode === "login" ? "Sign in" : mode === "register" ? "Create account" : "Send reset link"}
                    <ArrowRight className="w-4 h-4 opacity-70" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Divider + Google */}
          {mode !== "reset" && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E2E8F0]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-3 text-[12px] text-[#64748B] bg-white">
                    or
                  </span>
                </div>
              </div>

              <form action={loginWithGoogle as any}>
                <button type="submit" className="auth-google-btn w-full flex items-center justify-center gap-2 text-[14px] font-medium">
                  <GoogleIcon />
                  Continue with Google
                </button>
              </form>
            </>
          )}

          {/* Toggle mode */}
          <div className="mt-6 text-center">
            {mode === "login" ? (
              <p className="text-[13px] text-[#64748B]">
                Don&apos;t have an account?{" "}
                <button onClick={() => switchMode("register")} className="font-medium text-[#111827] hover:text-[#2563EB] transition-colors">
                  Sign up
                </button>
              </p>
            ) : (
              <p className="text-[13px] text-[#64748B]">
                Already have an account?{" "}
                <button onClick={() => switchMode("login")} className="font-medium text-[#111827] hover:text-[#2563EB] transition-colors">
                  Sign in
                </button>
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-[#94A3B8]">Loading...</div>}>
      <AuthContent />
    </Suspense>
  )
}
