import { db } from "@/lib/db"
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { AtsScoreChart } from "./DashboardCharts"
import { ResumeHistoryTable } from "@/components/ResumeHistoryTable"
import { LogoutButton } from "@/components/LogoutButton"
import { Plus, Database, Settings, FileText, ArrowUpRight } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const dbUser = await db.user.findUnique({
    where: { supabaseId: user.id },
    include: {
      careerProfile: {
        select: {
          professionalSummary: true,
          phone: true,
          location: true,
          _count: {
            select: { experiences: true, education: true, skills: true }
          }
        }
      },
      generatedResumes: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          atsScore: true,
          createdAt: true,
          pdfUrl: true,
          docxUrl: true,
          job: { select: { title: true, company: true } }
        }
      }
    }
  })

  if (!dbUser || !dbUser.careerProfile) {
    redirect("/login")
  }

  const profile = dbUser.careerProfile
  const resumes = dbUser.generatedResumes

  // Calculate Vault Completion
  let completion = 0
  if (profile.professionalSummary) completion += 20
  if (profile.phone && profile.location) completion += 20
  if (profile._count.experiences > 0) completion += 20
  if (profile._count.education > 0) completion += 20
  if (profile._count.skills > 0) completion += 20

  const avgAts = resumes.length > 0 
    ? Math.round(resumes.reduce((acc, r) => acc + r.atsScore, 0) / resumes.length)
    : 0

  const chartData = [...resumes].reverse().map(r => ({
    date: new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    score: r.atsScore
  }))

  const firstName = dbUser.name ? dbUser.name.split(' ')[0] : 'there'

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      {/* Workspace Header */}
      <header className="border-b border-[#E2E8F0] bg-white px-8 py-5 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#111827] flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
              <line x1="4" y1="22" x2="4" y2="15" />
            </svg>
          </div>
          <span className="font-bold text-[15px] tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>Switch</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/settings" className="p-2 text-[#64748B] hover:text-[#111827] transition-colors rounded-md hover:bg-[#F1F5F9]">
            <Settings className="w-4 h-4" />
          </Link>
          <LogoutButton />
          <Link href="/jobs/new" className="btn-premium h-8 text-[13px]">
            <Plus className="w-4 h-4" />
            New Resume
          </Link>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-8 py-12 animate-fade-in">
        
        <div className="mb-12">
          <h1 className="h1 mb-2">Good morning, {firstName}.</h1>
          <p className="p">Here's a summary of your career workspace.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
          {/* Quick Actions / Main CTA */}
          <div className="col-span-1 lg:col-span-1 flex flex-col gap-3">
            <Link href="/jobs/new" className="flex-1 bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-premium hover:shadow-premium-hover transition-all group flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-full bg-[#111827]/5 flex items-center justify-center text-[#111827] mb-4">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-[15px] mb-1 group-hover:text-[#2563EB] transition-colors">Match Job</h3>
                <p className="text-[13px] text-[#64748B] leading-[1.5]">Parse a job description and generate a tailored resume.</p>
              </div>
              <div className="flex items-center text-[12px] font-medium text-[#111827] mt-4 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 transform duration-200">
                Start <ArrowUpRight className="w-3 h-3 ml-1" />
              </div>
            </Link>
            
            <Link href="/vault" className="bg-white border border-[#E2E8F0] rounded-xl p-5 hover:border-[#111827]/20 transition-all group flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Database className="w-4 h-4 text-[#64748B] group-hover:text-[#111827] transition-colors" />
                <span className="font-medium text-[14px]">Career Vault</span>
              </div>
              <div className="text-[12px] font-mono font-medium text-[#2563EB] bg-[#2563EB]/10 px-2 py-0.5 rounded-full">
                {completion}%
              </div>
            </Link>
          </div>

          {/* Stats Overview */}
          <div className="col-span-1 lg:col-span-3 grid grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm flex flex-col justify-between">
              <div className="text-[13px] font-medium text-[#64748B] mb-2 uppercase tracking-wider">Total Generated</div>
              <div className="flex items-baseline gap-2">
                <div className="text-[40px] font-bold tracking-tight text-[#111827] font-mono">{resumes.length}</div>
                <div className="text-[14px] text-[#64748B]">resumes</div>
              </div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm flex flex-col justify-between">
              <div className="text-[13px] font-medium text-[#64748B] mb-2 uppercase tracking-wider">Avg. ATS Match</div>
              <div className="flex items-baseline gap-2">
                <div className="text-[40px] font-bold tracking-tight text-[#10B981] font-mono">{avgAts}%</div>
                <div className="text-[14px] text-[#64748B]">score</div>
              </div>
            </div>
            
            <div className="col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm">
               <div className="flex items-center justify-between mb-6">
                 <h3 className="text-[15px] font-semibold text-[#111827]">Match Trend</h3>
               </div>
               <div className="h-[180px]">
                 <AtsScoreChart data={chartData} />
               </div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[18px] font-semibold tracking-tight text-[#111827]" style={{ fontFamily: 'var(--font-heading)' }}>Recent Resumes</h2>
          </div>
          <ResumeHistoryTable resumes={resumes} />
        </div>
        
      </main>
    </div>
  )
}
