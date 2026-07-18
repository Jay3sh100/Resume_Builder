export const maxDuration = 60;
import { db } from "@/lib/db"
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import { JobReviewClient } from "./JobReviewClient"

export default async function JobReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const dbUser = await db.user.findUnique({ where: { supabaseId: user.id } })
  if (!dbUser) redirect("/login")

  const job = await db.jobDescription.findUnique({
    where: { id: id, userId: dbUser.id }
  })

  if (!job) {
    return (
      <div className="min-h-screen bg-[#F0F2F6] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Job Not Found</h2>
          <p className="text-slate-500">The job description could not be found or you don't have access to it.</p>
        </div>
      </div>
    )
  }

  return <JobReviewClient job={job} />
}
