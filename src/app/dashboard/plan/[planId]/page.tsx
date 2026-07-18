import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { createClient } from "@/utils/supabase/server"
import { PlanReviewForm } from "@/components/plan/PlanReviewForm"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function PlanReviewPage({ params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect("/login")

  const dbUser = await db.user.findUnique({
    where: { supabaseId: user.id }
  })
  if (!dbUser) return redirect("/login")

  const templates = await db.resumeTemplate.findMany({
    where: { userId: dbUser.id },
    orderBy: { createdAt: 'desc' }
  })

  const plan = await db.optimizationPlan.findUnique({
    where: { id: planId, userId: dbUser.id },
    include: { job: true }
  })

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Plan Not Found</h1>
        <p className="text-gray-500 mb-6">The optimization plan you are looking for does not exist.</p>
        <Link href="/dashboard" className="btn-secondary">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
      </div>
    )
  }

  if (plan.status === "approved") {
    // If it's already approved, it should probably redirect to the generated resume, 
    // but for now let's just show a message.
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Plan Already Approved</h1>
        <p className="text-gray-500 mb-6">This optimization plan has already been applied.</p>
        <Link href="/dashboard" className="btn-secondary">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div className="mb-8">
        <Link href={`/dashboard/ats/${plan.jobId}`} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to ATS Analysis
        </Link>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">
          Review Optimization Plan
        </h1>
        <p className="text-gray-500 mt-2 max-w-3xl">
          The AI has evaluated your Career Profile against the role at <strong>{plan.job.company}</strong>. 
          Review the proposed changes below. Nothing is applied without your approval.
        </p>
      </div>

      <PlanReviewForm planId={plan.id} initialPlan={plan.plan} templates={templates} />
    </div>
  )
}
