"use server"

import { db as prisma } from "@/lib/db"
import { createClient } from "@/utils/supabase/server"
import { parseDocxTemplate, parsePdfTemplate, TemplateMetadata } from "@/lib/template-engine/parser"
import { revalidatePath } from "next/cache"

async function getAuthUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  const dbUser = await prisma.user.findUnique({ where: { email: user.email! } })
  if (!dbUser) throw new Error("User not found in DB")
  return dbUser
}

export async function uploadTemplateAction(formData: FormData) {
  try {
    const user = await getAuthUser()
    const file = formData.get("file") as File
    
    if (!file) {
      return { error: "No file provided" }
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    let metadata: TemplateMetadata;

    if (file.name.endsWith(".docx")) {
      metadata = await parseDocxTemplate(buffer)
    } else if (file.name.endsWith(".pdf")) {
      metadata = await parsePdfTemplate(buffer)
    } else {
      return { error: "Unsupported file type. Please upload DOCX or PDF." }
    }

    const template = await prisma.resumeTemplate.create({
      data: {
        userId: user.id,
        name: file.name,
        fonts: metadata.fonts as any,
        margins: metadata.margins as any,
        spacing: metadata.spacing as any,
        bulletStyle: metadata.bulletStyle,
        pageLayout: metadata.pageLayout,
      }
    })

    revalidatePath("/vault")
    return { success: true, template }
  } catch (error: any) {
    console.error("Template upload error:", error)
    return { error: error.message || "Failed to process template" }
  }
}

export async function getTemplatesAction() {
  try {
    const user = await getAuthUser()
    const templates = await prisma.resumeTemplate.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    })
    return { success: true, templates }
  } catch (error: any) {
    console.error("Failed to get templates:", error)
    return { error: error.message || "Failed to get templates" }
  }
}

export async function deleteTemplateAction(id: string) {
  try {
    const user = await getAuthUser()
    await prisma.resumeTemplate.delete({
      where: { id, userId: user.id }
    })
    revalidatePath("/vault")
    return { success: true }
  } catch (error: any) {
    console.error("Failed to delete template:", error)
    return { error: error.message || "Failed to delete template" }
  }
}
