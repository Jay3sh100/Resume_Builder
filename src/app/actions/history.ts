"use server"

import { createClient } from "@/utils/supabase/server"
import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function deleteResumeAction(resumeId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: "Unauthorized" }

    const dbUser = await db.user.findUnique({
      where: { supabaseId: user.id }
    })

    if (!dbUser) return { error: "User not found" }

    // Ensure the resume belongs to the user before deleting
    const resume = await db.generatedResume.findUnique({
      where: { id: resumeId, userId: dbUser.id }
    })

    if (!resume) return { error: "Resume not found or access denied" }

    await db.generatedResume.delete({
      where: { id: resumeId }
    })

    revalidatePath("/dashboard")
    return { success: true }
  } catch (error: any) {
    console.error("Delete Resume Error:", error)
    return { error: error.message || "Failed to delete resume." }
  }
}
