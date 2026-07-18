"use server"

import { createClient } from "@/utils/supabase/server"
import { db } from "@/lib/db"

export async function saveExportUrls(resumeId: string, docxUrl?: string, pdfUrl?: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: "Unauthorized" }

    const dbUser = await db.user.findUnique({
      where: { supabaseId: user.id }
    })

    if (!dbUser) return { error: "User not found" }

    const updateData: any = {}
    if (docxUrl) updateData.docxUrl = docxUrl
    if (pdfUrl) updateData.pdfUrl = pdfUrl

    await db.generatedResume.update({
      where: { id: resumeId, userId: dbUser.id },
      data: updateData
    })

    return { success: true }
  } catch (error: any) {
    console.error("Save Export URL Error:", error)
    return { error: error.message || "Failed to save export URLs." }
  }
}
