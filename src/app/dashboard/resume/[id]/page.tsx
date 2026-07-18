import { createClient } from "@/utils/supabase/server"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { ResumeDashboardTabs } from "@/components/ResumeDashboardTabs"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function ResumePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const dbUser = await db.user.findUnique({ where: { supabaseId: user.id } })
  if (!dbUser) redirect("/login")

  const resume = await db.generatedResume.findUnique({
    where: { id: id, userId: dbUser.id },
    include: { job: true, template: true }
  })

  const userProfile = await db.careerProfile.findUnique({
    where: { userId: dbUser.id },
    include: { user: true }
  })

  if (!resume) {
    return (
      <div className="p-8 text-center text-slate-500">
        Resume not found.
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F0F2F6] font-sans pb-20">
      
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-lg font-bold text-slate-800">{resume.title}</h1>
              <p className="text-xs font-medium text-slate-500">For {resume.job.company || "Target Role"}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ResumeDashboardTabs resume={resume} userProfile={userProfile} />
      </main>
    </div>
  )
}
