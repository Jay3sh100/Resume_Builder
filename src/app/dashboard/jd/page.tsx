import { JDIntelligenceUI } from "@/components/jd/JDIntelligenceUI"
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"

export const metadata = {
  title: 'JD Engine | SWITCH',
  description: 'Job Description Intelligence Engine',
}

export default async function JDEnginePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans text-[#111827]">
      <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <JDIntelligenceUI />
      </main>
    </div>
  )
}
