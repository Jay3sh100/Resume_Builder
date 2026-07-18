"use server"

import { createClient } from "@/utils/supabase/server"
import { db } from "@/lib/db"
import { calculateATSScore } from "@/lib/ats"
import { ResumeOutput } from "@/lib/ai/schema"

export async function analyzeVaultAgainstJD(jdId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: "Unauthorized" }

    const dbUser = await db.user.findUnique({
      where: { supabaseId: user.id },
      include: { careerProfile: true }
    })

    if (!dbUser || !dbUser.careerProfile) return { error: "User profile not found." }

    const job = await db.jobDescription.findUnique({
      where: { id: jdId, userId: dbUser.id }
    })

    if (!job) return { error: "Job description not found." }

    const vault = await db.careerProfile.findUnique({
      where: { userId: dbUser.id },
      include: {
        experiences: true,
        projects: true,
        skills: true,
        education: true,
        certifications: true,
        awards: true,
        languages: true
      }
    })

    if (!vault) return { error: "Career vault is empty." }

    // Map Vault to ResumeOutput format for ATS analysis
    const vaultAsResume: ResumeOutput = {
      summary: vault.professionalSummary || "",
      experience: vault.experiences.map(e => ({
        company: e.company,
        position: e.position,
        startDate: e.startDate.toISOString().split("T")[0],
        endDate: e.endDate ? e.endDate.toISOString().split("T")[0] : undefined,
        isCurrent: e.isCurrent,
        responsibilities: e.responsibilities.map(r => ({ text: r })),
        achievements: e.achievements,
        tools: e.tools,
        technologies: e.technologies
      })),
      projects: vault.projects.map(p => ({
        name: p.name,
        problem: p.problem || undefined,
        solution: p.solution || undefined,
        role: p.role || undefined,
        responsibilities: p.responsibilities,
        technologies: p.technologies,
        outcome: p.outcome || undefined
      })),
      skills: vault.skills.reduce((acc, skill) => {
        const existingCat = acc.find(c => c.categoryLabel === skill.category)
        if (existingCat) {
          existingCat.items.push(skill.name)
        } else {
          acc.push({ categoryLabel: skill.category, items: [skill.name] })
        }
        return acc
      }, [] as { categoryLabel: string; items: string[] }[]),
      education: vault.education.map(e => ({
        degree: e.degree,
        college: e.college,
        year: e.year,
        gpa: e.gpa || undefined
      })),
      certifications: vault.certifications.map(c => ({
        title: c.title,
        issuer: c.issuer || undefined
      }))
    }

    const atsResult = calculateATSScore(
      vaultAsResume,
      job.extractedSkills,
      job.extractedKeywords
    )

    return { success: true, result: atsResult, jobTitle: job.title, jobCompany: job.company }
  } catch (error: any) {
    console.error("ATS Analysis Error:", error)
    return { error: error.message || "Failed to analyze ATS score." }
  }
}
