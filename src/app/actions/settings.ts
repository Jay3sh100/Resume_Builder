"use server"

import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

const profileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").max(100)
})

const passwordSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters")
})

export async function updateProfile(formData: FormData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: "Unauthorized" }

    const fullName = formData.get("fullName") as string
    
    // Zod validation
    const parsed = profileSchema.safeParse({ fullName })
    if (!parsed.success) return { error: parsed.error.issues[0].message }
    
    const dbUser = await db.user.findUnique({ where: { supabaseId: user.id } })
    if (!dbUser) return { error: "User not found" }

    await db.careerProfile.update({
      where: { userId: dbUser.id },
      data: { fullName }
    })

    // Also update User record name
    await db.user.update({
      where: { id: dbUser.id },
      data: { name: fullName }
    })

    revalidatePath("/dashboard/settings")
    return { success: true }
  } catch (error: any) {
    return { error: error.message || "Failed to update profile." }
  }
}

export async function updatePassword(formData: FormData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: "Unauthorized" }

    const password = formData.get("password") as string
    
    // Zod validation
    const parsed = passwordSchema.safeParse({ password })
    if (!parsed.success) return { error: parsed.error.issues[0].message }

    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error

    return { success: true }
  } catch (error: any) {
    return { error: error.message || "Failed to update password." }
  }
}

export async function deleteAccount() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: "Unauthorized" }

    // 1. Delete Prisma User (Cascades to all data: profiles, resumes, jobs, api usage)
    await db.user.delete({
      where: { supabaseId: user.id }
    })

    // 2. Delete Supabase Auth User
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(user.id)
    
    if (authError) {
      console.error("Auth Deletion Error:", authError)
      return { error: "Postgres data deleted, but Auth deletion failed. Please contact support." }
    }

    return { success: true }
  } catch (error: any) {
    console.error("Delete Account Error:", error)
    return { error: error.message || "Failed to delete account." }
  }
}

export async function incrementApiUsage(userId: string) {
  const month = new Date().toISOString().slice(0, 7) // "YYYY-MM"
  
  await db.apiUsage.upsert({
    where: {
      userId_month: { userId, month }
    },
    update: {
      count: { increment: 1 }
    },
    create: {
      userId,
      month,
      count: 1
    }
  })
}

export async function checkRateLimit(userId: string) {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)

  const [resumesCount, jdCount] = await Promise.all([
    db.generatedResume.count({
      where: { userId, createdAt: { gte: yesterday } }
    }),
    db.jobDescription.count({
      where: { userId, createdAt: { gte: yesterday } }
    })
  ])

  const total = resumesCount + jdCount
  const MAX_PER_DAY = 20

  if (total >= MAX_PER_DAY) {
    throw new Error(`Rate limit exceeded. You have used your ${MAX_PER_DAY} generations for the day. Please try again tomorrow.`)
  }
}
