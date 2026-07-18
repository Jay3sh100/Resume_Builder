import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  const client = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
          }
        },
      },
    }
  )

  // BYPASS LOGIN: Mock user for testing
  client.auth.getUser = async () => {
    const { PrismaClient } = require("@prisma/client")
    const { Pool } = require("pg")
    const { PrismaPg } = require("@prisma/adapter-pg")
    
    // Create isolated DB instance so we don't circularly import
    const pool = new Pool({ connectionString: process.env.DATABASE_URL })
    const adapter = new PrismaPg(pool)
    const db = new PrismaClient({ adapter })
    
    const user = await db.user.findFirst()
    if (user) {
      return { data: { user: { id: user.supabaseId, email: user.email } } } as any
    }
    return { data: { user: null } } as any
  }

  return client
}
