import { db } from "@/lib/db"
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import VaultClient from "./VaultClient"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { LogoutButton } from "@/components/LogoutButton"

export default async function VaultPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/login")
  }

  // Ensure DB user exists for relations
  const dbUser = await db.user.findUnique({ 
    where: { supabaseId: user.id },
    include: {
      careerProfile: {
        include: {
          experiences: { orderBy: { order: 'asc' } },
          projects: { orderBy: { order: 'asc' } },
          skills: true,
          certifications: true,
          education: true,
          awards: true,
          languages: true
        }
      }
    }
  })

  if (!dbUser || !dbUser.careerProfile) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <header className="border-b border-[#E2E8F0] bg-white px-8 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center">
          <Link href="/dashboard" className="flex items-center gap-2 text-[#64748B] hover:text-[#111827] transition-colors text-[14px] font-medium mr-6">
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <div className="h-4 w-px bg-[#E2E8F0] mr-6"></div>
          <h1 className="font-semibold text-[15px] tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>Career Vault</h1>
        </div>
        <LogoutButton />
      </header>

      <main className="max-w-[1100px] mx-auto px-8 py-10">
        <VaultClient profile={dbUser.careerProfile} />
      </main>
    </div>
  )
}
