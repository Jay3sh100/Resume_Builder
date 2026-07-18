"use server"

import { db } from "@/lib/db"
import { createClient } from "@/utils/supabase/server"
import { revalidatePath } from "next/cache"
import { z } from "zod"

// --- Validation Schemas ---

const personalSchema = z.object({
  fullName: z.string().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  portfolioUrl: z.string().optional(),
  linkedinUrl: z.string().optional(),
  githubUrl: z.string().optional(),
})

const summarySchema = z.object({
  professionalSummary: z.string().optional(),
})

const expSchema = z.object({
  id: z.string().optional(),
  company: z.string().min(1, "Company is required"),
  position: z.string().min(1, "Position is required"),
  domain: z.string().optional(),
  startDate: z.string().min(1, "Start Date is required"),
  endDate: z.string().optional(),
  isCurrent: z.boolean().default(false),
  responsibilities: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
  tools: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  methodology: z.string().optional(),
  teamSize: z.string().optional(),
  stakeholders: z.string().optional(),
  metrics: z.string().optional()
})

const projSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  role: z.string().optional(),
  problem: z.string().optional(),
  solution: z.string().optional(),
  responsibilities: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  outcome: z.string().optional(),
  metrics: z.string().optional()
})

const skillSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Skill name is required"),
  category: z.string().default("technical")
})

const certSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  issuer: z.string().optional(),
  issueDate: z.string().optional(),
  credentialUrl: z.string().optional(),
})

const eduSchema = z.object({
  id: z.string().optional(),
  college: z.string().min(1, "College is required"),
  degree: z.string().min(1, "Degree is required"),
  year: z.string().min(1, "Year is required"),
  gpa: z.string().optional()
})

const awardSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  issuer: z.string().optional(),
  year: z.string().optional(),
})

const langSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Language name is required"),
  proficiency: z.string().min(1, "Proficiency is required"),
})

// --- Internal Utilities ---

async function getProfileId() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  let dbUser = await db.user.findUnique({ where: { email: user.email! }, include: { careerProfile: true } })
  if (!dbUser) {
    dbUser = await db.user.create({
      data: {
        id: user.id,
        supabaseId: user.id,
        email: user.email!,
        name: user.user_metadata?.full_name || user.email,
        careerProfile: { create: {} }
      },
      include: { careerProfile: true }
    })
  } else if (!dbUser.careerProfile) {
    const profile = await db.careerProfile.create({ data: { userId: dbUser.id } })
    return profile.id
  }
  return dbUser.careerProfile!.id
}

async function recalculateCompletion(profileId: string) {
  const profile = await db.careerProfile.findUnique({
    where: { id: profileId },
    include: {
      experiences: true,
      projects: true,
      skills: true,
      education: true
    }
  })
  if (!profile) return

  let score = 0
  if (profile.fullName && profile.phone) score += 20
  if (profile.professionalSummary && profile.professionalSummary.length > 50) score += 20
  if (profile.experiences.length > 0) score += 30
  if (profile.skills.length > 0) score += 10
  if (profile.education.length > 0) score += 10
  if (profile.projects.length > 0) score += 10

  score = Math.min(100, score)

  await db.careerProfile.update({
    where: { id: profileId },
    data: { completionPercent: score }
  })
}

// --- API Actions ---

export async function savePersonal(data: z.infer<typeof personalSchema>) {
  const profileId = await getProfileId()
  const parsed = personalSchema.parse(data)
  await db.careerProfile.update({ where: { id: profileId }, data: parsed })
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

export async function saveSummary(data: z.infer<typeof summarySchema>) {
  const profileId = await getProfileId()
  const parsed = summarySchema.parse(data)
  await db.careerProfile.update({ where: { id: profileId }, data: parsed })
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

// Experience
export async function saveExperience(data: z.infer<typeof expSchema>) {
  const profileId = await getProfileId()
  const parsed = expSchema.parse(data)
  const startDate = new Date(parsed.startDate)
  const endDate = parsed.endDate && !parsed.isCurrent ? new Date(parsed.endDate) : null

  const dataToSave = { ...parsed, startDate, endDate, id: undefined }

  if (parsed.id) {
    await db.experience.update({ where: { id: parsed.id, profileId }, data: dataToSave })
  } else {
    // Get max order
    const existing = await db.experience.findMany({ where: { profileId } })
    await db.experience.create({ data: { ...dataToSave, profileId, order: existing.length } })
  }
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

export async function deleteExperience(id: string) {
  const profileId = await getProfileId()
  await db.experience.delete({ where: { id, profileId } })
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

export async function reorderExperiences(items: { id: string, order: number }[]) {
  const profileId = await getProfileId()
  await db.$transaction(
    items.map(item => db.experience.update({
      where: { id: item.id, profileId },
      data: { order: item.order }
    }))
  )
  revalidatePath("/vault")
}

// Projects
export async function saveProject(data: z.infer<typeof projSchema>) {
  const profileId = await getProfileId()
  const parsed = projSchema.parse(data)
  const dataToSave = { ...parsed, id: undefined }
  if (parsed.id) {
    await db.project.update({ where: { id: parsed.id, profileId }, data: dataToSave })
  } else {
    const existing = await db.project.findMany({ where: { profileId } })
    await db.project.create({ data: { ...dataToSave, profileId, order: existing.length } })
  }
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

export async function deleteProject(id: string) {
  const profileId = await getProfileId()
  await db.project.delete({ where: { id, profileId } })
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

export async function reorderProjects(items: { id: string, order: number }[]) {
  const profileId = await getProfileId()
  await db.$transaction(
    items.map(item => db.project.update({
      where: { id: item.id, profileId },
      data: { order: item.order }
    }))
  )
  revalidatePath("/vault")
}

// Skills
export async function saveSkill(data: z.infer<typeof skillSchema>) {
  const profileId = await getProfileId()
  const parsed = skillSchema.parse(data)
  if (parsed.id) {
    await db.skill.update({ where: { id: parsed.id, profileId }, data: { ...parsed, id: undefined } })
  } else {
    await db.skill.create({ data: { ...parsed, profileId, id: undefined } })
  }
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

export async function deleteSkill(id: string) {
  const profileId = await getProfileId()
  await db.skill.delete({ where: { id, profileId } })
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

// Certifications
export async function saveCertification(data: z.infer<typeof certSchema>) {
  const profileId = await getProfileId()
  const parsed = certSchema.parse(data)
  const issueDate = parsed.issueDate ? new Date(parsed.issueDate) : null
  const dataToSave = { ...parsed, issueDate, id: undefined }

  if (parsed.id) {
    await db.certification.update({ where: { id: parsed.id, profileId }, data: dataToSave })
  } else {
    await db.certification.create({ data: { ...dataToSave, profileId } })
  }
  revalidatePath("/vault")
}

export async function deleteCertification(id: string) {
  const profileId = await getProfileId()
  await db.certification.delete({ where: { id, profileId } })
  revalidatePath("/vault")
}

// Education
export async function saveEducation(data: z.infer<typeof eduSchema>) {
  const profileId = await getProfileId()
  const parsed = eduSchema.parse(data)
  if (parsed.id) {
    await db.education.update({ where: { id: parsed.id, profileId }, data: { ...parsed, id: undefined } })
  } else {
    await db.education.create({ data: { ...parsed, profileId, id: undefined } })
  }
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

export async function deleteEducation(id: string) {
  const profileId = await getProfileId()
  await db.education.delete({ where: { id, profileId } })
  await recalculateCompletion(profileId)
  revalidatePath("/vault")
}

// Awards
export async function saveAward(data: z.infer<typeof awardSchema>) {
  const profileId = await getProfileId()
  const parsed = awardSchema.parse(data)
  if (parsed.id) {
    await db.award.update({ where: { id: parsed.id, profileId }, data: { ...parsed, id: undefined } })
  } else {
    await db.award.create({ data: { ...parsed, profileId, id: undefined } })
  }
  revalidatePath("/vault")
}

export async function deleteAward(id: string) {
  const profileId = await getProfileId()
  await db.award.delete({ where: { id, profileId } })
  revalidatePath("/vault")
}

// Languages
export async function saveLanguage(data: z.infer<typeof langSchema>) {
  const profileId = await getProfileId()
  const parsed = langSchema.parse(data)
  if (parsed.id) {
    await db.language.update({ where: { id: parsed.id, profileId }, data: { ...parsed, id: undefined } })
  } else {
    await db.language.create({ data: { ...parsed, profileId, id: undefined } })
  }
  revalidatePath("/vault")
}

export async function deleteLanguage(id: string) {
  const profileId = await getProfileId()
  await db.language.delete({ where: { id, profileId } })
  revalidatePath("/vault")
}


import { vaultImportSchema } from "@/lib/ai/schema"
import { callOpenRouterWithRetry } from "@/lib/ai/client"

export async function importResumeAction(formData: FormData) {
  try {
    const profileId = await getProfileId()
    const file = formData.get("file") as File | null

    if (!file || file.size === 0) {
      return { error: "Please upload a valid PDF or DOCX file." }
    }

    let rawContent = ""
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    
    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      // Polyfill for DOMMatrix in Node/Next.js edge runtimes
      if (typeof (globalThis as any).DOMMatrix === "undefined") {
        (globalThis as any).DOMMatrix = class DOMMatrix {
          a=1; b=0; c=0; d=1; e=0; f=0;
          constructor() {}
        }
      }
      if (typeof (globalThis as any).Path2D === "undefined") {
        (globalThis as any).Path2D = class Path2D {}
      }

      const pdfParseModule = require("pdf-parse")
      const pdfParse = pdfParseModule.default || pdfParseModule
      const pdfData = await pdfParse(buffer)
      rawContent = pdfData.text
    } else if (
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || 
      file.name.endsWith(".docx")
    ) {
      const mammoth = require("mammoth")
      const result = await mammoth.extractRawText({ buffer })
      rawContent = result.value
    } else {
      return { error: "Unsupported file type. Please upload a PDF or DOCX." }
    }

    if (rawContent.length < 50) {
      return { error: "The provided document is too short or could not be read." }
    }

    const systemPrompt = `You are an expert career data extraction AI.
Your task is to analyze the following raw resume text and extract all career information into a strict JSON format matching the Vault structure.
If you cannot find a specific piece of information, use null or an empty array.
Make sure all dates are formatted correctly.`

    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Raw Resume:\n\n${rawContent}` }
    ]

    const parsedData = await callOpenRouterWithRetry(messages, vaultImportSchema)

    // Run a transaction to wipe existing lists and insert new ones
    await db.$transaction(async (tx) => {
      // Update core profile fields
      await tx.careerProfile.update({
        where: { id: profileId },
        data: {
          fullName: parsedData.fullName,
          phone: parsedData.phone,
          location: parsedData.location,
          linkedinUrl: parsedData.linkedinUrl,
          portfolioUrl: parsedData.portfolioUrl,
          githubUrl: parsedData.githubUrl,
          professionalSummary: parsedData.professionalSummary,
          completionPercent: 80 // Automatically boost completion percent
        }
      })

      // Wipe existing
      await tx.experience.deleteMany({ where: { profileId } })
      await tx.project.deleteMany({ where: { profileId } })
      await tx.skill.deleteMany({ where: { profileId } })
      await tx.education.deleteMany({ where: { profileId } })
      await tx.certification.deleteMany({ where: { profileId } })
      await tx.award.deleteMany({ where: { profileId } })
      await tx.language.deleteMany({ where: { profileId } })

      // Insert Experiences
      if (parsedData.experiences?.length) {
        await tx.experience.createMany({
          data: parsedData.experiences.map((exp: any) => ({
            profileId,
            company: exp.company || "Unknown Company",
            position: exp.position || "Unknown Role",
            startDate: new Date(exp.startDate || Date.now()),
            endDate: exp.endDate && !exp.isCurrent ? new Date(exp.endDate) : null,
            isCurrent: exp.isCurrent,
            responsibilities: exp.responsibilities || [],
            achievements: exp.achievements || [],
            technologies: exp.technologies || []
          }))
        })
      }

      // Insert Projects
      if (parsedData.projects?.length) {
        await tx.project.createMany({
          data: parsedData.projects.map((proj: any) => ({
            profileId,
            name: proj.name || "Unknown Project",
            role: proj.role,
            problem: proj.description,
            responsibilities: proj.responsibilities || [],
            technologies: proj.technologies || []
          }))
        })
      }

      // Insert Skills
      if (parsedData.skills?.length) {
        await tx.skill.createMany({
          data: parsedData.skills.map((skill: any) => ({
            profileId,
            name: skill.name || "Unknown Skill",
            category: skill.category || "technical"
          }))
        })
      }

      // Insert Education
      if (parsedData.education?.length) {
        await tx.education.createMany({
          data: parsedData.education.map((edu: any) => ({
            profileId,
            degree: edu.degree || "Unknown Degree",
            college: edu.college || "Unknown College",
            year: edu.year || "Unknown Year"
          }))
        })
      }

      // Insert Certifications
      if (parsedData.certifications?.length) {
        await tx.certification.createMany({
          data: parsedData.certifications.map((cert: any) => ({
            profileId,
            title: cert.title || "Unknown Cert",
            issuer: cert.issuer
          }))
        })
      }

      // Insert Awards
      if (parsedData.awards?.length) {
        await tx.award.createMany({
          data: parsedData.awards.map((award: any) => ({
            profileId,
            title: award.title || "Unknown Award",
            issuer: award.issuer,
            year: award.year
          }))
        })
      }

      // Insert Languages
      if (parsedData.languages?.length) {
        await tx.language.createMany({
          data: parsedData.languages.map((lang: any) => ({
            profileId,
            name: lang.name || "Unknown Language",
            proficiency: lang.proficiency || "professional"
          }))
        })
      }
    })

    revalidatePath("/vault")
    return { success: true }

  } catch (error: any) {
    console.error("Vault Import Error:", error)
    return { error: error.message || "Failed to parse and import resume." }
  }
}

