"use server"

import { createClient } from "@/utils/supabase/server"
import { db } from "@/lib/db"
import { getResumeSignedUrl } from "@/lib/storage/getSignedUrl"

export async function getDownloadUrl(resumeId: string, type: 'pdf' | 'docx') {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: "Unauthorized" }
    }

    const dbUser = await db.user.findUnique({
      where: { supabaseId: user.id }
    })

    if (!dbUser) {
      return { error: "User not found" }
    }

    // Verify ownership of the resume
    const resume = await db.generatedResume.findUnique({
      where: { id: resumeId, userId: dbUser.id }
    })

    if (!resume) {
      return { error: "Resume not found or access denied" }
    }

    const storagePath = type === 'pdf' ? resume.pdfUrl : resume.docxUrl

    if (!storagePath) {
      return { error: `No ${type.toUpperCase()} file found for this resume. Please export it first.` }
    }

    // Generate the signed URL securely on the server
    const { signedUrl, error } = await getResumeSignedUrl(storagePath)

    if (error || !signedUrl) {
      return { error: error || "Failed to generate download link" }
    }

    return { signedUrl }
  } catch (error: any) {
    console.error("Download URL Error:", error)
    return { error: error.message || "An unexpected error occurred" }
  }
}
