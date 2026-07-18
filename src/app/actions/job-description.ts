"use server"

import { db as prisma } from "@/lib/db"
import { createClient } from "@/utils/supabase/server"
import { extractJobDescriptionData } from "@/lib/ai/jd-extractor"
import { revalidatePath } from "next/cache"
import pdfParse from "pdf-parse"

async function getAuthUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  const dbUser = await prisma.user.findUnique({ where: { email: user.email! } })
  if (!dbUser) throw new Error("User not found in DB")
  return dbUser
}

export async function parsePdfAction(formData: FormData) {
  try {
    await getAuthUser() // ensure authed
    const file = formData.get("file") as File
    if (!file) throw new Error("No file uploaded")
    
    const buffer = Buffer.from(await file.arrayBuffer())
    const data = await pdfParse(buffer)
    return { success: true, text: data.text }
  } catch (error: any) {
    console.error("PDF Parse error:", error)
    return { error: error.message || "Failed to parse PDF" }
  }
}

export async function extractJDAction(rawText: string) {
  try {
    await getAuthUser() // ensure authed
    if (!rawText.trim()) throw new Error("No text provided")
    
    const extracted = await extractJobDescriptionData(rawText)
    return { success: true, extracted }
  } catch (error: any) {
    console.error("JD Extraction error:", error)
    return { error: error.message || "Failed to extract JD data" }
  }
}

export async function saveJDAction(data: any, rawContent: string) {
  try {
    const user = await getAuthUser()
    
    const jd = await prisma.jobDescription.create({
      data: {
        userId: user.id,
        title: data.title,
        company: data.company,
        rawContent,
        extractedSkills: data.extractedSkills || [],
        extractedTechnologies: data.extractedTechnologies || [],
        extractedResponsibilities: data.extractedResponsibilities || [],
        extractedKeywords: data.extractedKeywords || [],
        requiredExperience: data.requiredExperience,
        niceToHaveSkills: data.niceToHaveSkills || [],
        education: data.education || [],
        certifications: data.certifications || [],
        atsPriority: data.atsPriority || {},
        semanticKeywords: data.semanticKeywords || {},
      }
    })
    
    revalidatePath("/dashboard/jd")
    return { success: true, jd }
  } catch (error: any) {
    console.error("Save JD error:", error)
    return { error: error.message || "Failed to save JD" }
  }
}
