import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/vault'

  if (code) {
    const supabase = await createClient()
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error && session?.user) {
      const user = session.user
      
      // Auto-create User + empty CareerProfile row on first login
      let dbUser = await db.user.findUnique({ where: { supabaseId: user.id } })
      
      if (!dbUser) {
        dbUser = await db.user.create({
          data: {
            supabaseId: user.id,
            email: user.email!,
            name: user.user_metadata?.full_name || user.email,
            careerProfile: {
              create: {} // creates empty CareerProfile
            }
          }
        })
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Return the user to an error page with some instructions
  return NextResponse.redirect(`${origin}/login?error=Authentication failed`)
}
