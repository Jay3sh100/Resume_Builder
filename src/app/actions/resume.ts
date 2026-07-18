"use server"


import { createClient } from "@/utils/supabase/server"
import { db } from "@/lib/db"
import { callOpenRouterWithRetry } from "@/lib/ai/client"
import { getOptimizationSystemPrompt, getResumeUserPrompt } from "@/lib/ai/prompts"
import { optimizationPlanSchema, normalizeOptimizationPlan } from "@/lib/ai/schema"
import { calculateATSScore } from "@/lib/ats"
import { incrementApiUsage, checkRateLimit } from "./settings"

export async function generateOptimizationPlan(jobId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: "Unauthorized" }
    }

    const dbUser = await db.user.findUnique({
      where: { supabaseId: user.id },
      include: { careerProfile: true }
    })

    if (!dbUser || !dbUser.careerProfile) {
      return { error: "User or career profile not found." }
    }

    // 2. Check Rate Limit
    await checkRateLimit(dbUser.id)

    // 1. Fetch Job Description
    const job = await db.jobDescription.findUnique({
      where: { id: jobId, userId: dbUser.id }
    })

    if (!job) return { error: "Job description not found" }

    // 2. Fetch full Career Vault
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

    if (!vault) return { error: "Career vault is empty. Please complete it first." }

    // Strip out IDs and timestamps from vault so AI doesn't get confused
    const cleanVault = {
      professionalSummary: vault.professionalSummary,
      experiences: vault.experiences.map(e => ({
        id: e.id, company: e.company, position: e.position, startDate: e.startDate, endDate: e.endDate, isCurrent: e.isCurrent, responsibilities: e.responsibilities, achievements: e.achievements, tools: e.tools, technologies: e.technologies
      })),
      projects: vault.projects.map(p => ({
        id: p.id, name: p.name, problem: p.problem, solution: p.solution, role: p.role, responsibilities: p.responsibilities, technologies: p.technologies, outcome: p.outcome
      })),
      skills: vault.skills.map(s => ({ name: s.name, category: s.category })),
      education: vault.education.map(e => ({ id: e.id, degree: e.degree, college: e.college, year: e.year })),
      certifications: vault.certifications.map(c => ({ id: c.id, title: c.title, issuer: c.issuer }))
    }

    // 3. Construct Initial Prompt
    const systemPrompt = getOptimizationSystemPrompt()
    const userPrompt = getResumeUserPrompt(cleanVault, job)
    
    let messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]

    // 4. AI Call with Retry and 55s Timeout
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("The AI took too long to respond. Please retry.")), 90000)
    })
    
    const parsedData = await Promise.race([
      callOpenRouterWithRetry(messages, optimizationPlanSchema),
      timeoutPromise
    ])

    const normalizedPlan = normalizeOptimizationPlan(parsedData, vault) as any

    // 5. Persistence
    const plan = await db.optimizationPlan.create({
      data: {
        userId: dbUser.id,
        jobId: job.id,
        plan: normalizedPlan,
        status: "pending"
      }
    })

    // 6. Track API Usage
    await incrementApiUsage(dbUser.id)

    return { success: true, id: plan.id }

  } catch (error: any) {
    console.error("Generate Resume Error:", error)
    return { error: error.message || "An unexpected error occurred during generation." }
  }
}

export async function updateResumeContent(resumeId: string, updatedContent: any) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: "Unauthorized" }

    const dbUser = await db.user.findUnique({
      where: { supabaseId: user.id }
    })

    if (!dbUser) return { error: "User not found" }

    await db.generatedResume.update({
      where: { id: resumeId, userId: dbUser.id },
      data: { structuredContent: updatedContent }
    })

    return { success: true }
  } catch (error: any) {
    console.error("Update Resume Error:", error)
    return { error: error.message || "Failed to save edits." }
  }
}

export async function saveTrimmedResume(resumeId: string, trimmedContent: any, droppedCount: number) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: "Unauthorized" }

    const dbUser = await db.user.findUnique({
      where: { supabaseId: user.id }
    })
    if (!dbUser) return { error: "User not found" }

    if (droppedCount > 0) {
      console.log(`[One-Page Enforcement] Trimmed ${droppedCount} bullets for resume ${resumeId} to fit one page.`)
    } else {
      console.log(`[One-Page Enforcement] Resume ${resumeId} fit perfectly without dropping bullets.`)
    }

    await db.generatedResume.update({
      where: { id: resumeId, userId: dbUser.id },
      data: { structuredContent: trimmedContent }
    })

    return { success: true }
  } catch (error: any) {
    console.error("Save Trimmed Resume Error:", error)
    return { error: error.message || "Failed to save trimmed layout." }
  }
}

export async function applyOptimizationPlan(planId: string, approvedPlanData: any, templateId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: "Unauthorized" }

    const dbUser = await db.user.findUnique({
      where: { supabaseId: user.id }
    })
    if (!dbUser) return { error: "User not found" }

    // 1. Fetch the plan and the original vault
    const plan = await db.optimizationPlan.findUnique({
      where: { id: planId, userId: dbUser.id },
      include: { job: true }
    })
    if (!plan) return { error: "Plan not found" }
    
    // We update the plan status to approved
    await db.optimizationPlan.update({
      where: { id: planId },
      data: { status: "approved" }
    })

    const vault = await db.careerProfile.findUnique({
      where: { userId: dbUser.id },
      include: {
        experiences: true,
        projects: true,
        skills: true,
        education: true,
        certifications: true
      }
    })
    if (!vault) return { error: "Vault not found" }

    // 2. Compile the final structuredContent based on the approvedPlanData
    // approvedPlanData matches OptimizationPlanOutput
    
    const finalResume = {
      summary: approvedPlanData.summary.action === "Hide" ? "" : (approvedPlanData.summary.proposedText || approvedPlanData.summary.originalText),
      experience: approvedPlanData.experience.filter((e: any) => e.action !== "Hide").map((e: any) => {
        const dbExp = vault.experiences.find(v => v.id === e.id)
        
        // Only keep bullets not hidden, ordered by suggestedOrder
        const activeBullets = e.bullets
          .filter((b: any) => b.action !== "Hide")
          .sort((a: any, b: any) => (a.suggestedOrder || 99) - (b.suggestedOrder || 99))
          
        return {
          company: e.company || dbExp?.company,
          position: e.position || dbExp?.position,
          startDate: dbExp?.startDate.toISOString().split("T")[0],
          endDate: dbExp?.endDate ? dbExp.endDate.toISOString().split("T")[0] : null,
          isCurrent: dbExp?.isCurrent,
          responsibilities: activeBullets.map((b: any) => ({
             text: b.proposedText || b.originalText,
             relevanceRank: b.suggestedOrder
          })),
          technologies: dbExp?.technologies || []
        }
      }),
      projects: approvedPlanData.projects.filter((p: any) => p.action !== "Hide").map((p: any) => {
        const dbProj = vault.projects.find(v => v.id === p.id)
        const activeBullets = p.bullets
          .filter((b: any) => b.action !== "Hide")
          .sort((a: any, b: any) => (a.suggestedOrder || 99) - (b.suggestedOrder || 99))
          
        return {
          name: p.name || dbProj?.name,
          role: dbProj?.role,
          description: dbProj?.problem ? `${dbProj.problem} ${dbProj.solution || ""}`.trim() : null,
          responsibilities: activeBullets.map((b: any) => b.proposedText || b.originalText),
          technologies: dbProj?.technologies || []
        }
      }),
      skills: approvedPlanData.skills.map((cat: any) => {
        return {
          categoryLabel: cat.categoryLabel,
          items: cat.items.filter((i: any) => i.action !== "Hide").map((i: any) => i.originalText)
        }
      }).filter((cat: any) => cat.items.length > 0),
      education: approvedPlanData.education.filter((e: any) => e.action !== "Hide").map((e: any) => {
        const dbEdu = vault.education.find(v => v.id === e.id)
        return {
          degree: dbEdu?.degree,
          college: dbEdu?.college,
          year: dbEdu?.year
        }
      }),
      certifications: approvedPlanData.certifications.filter((c: any) => c.action !== "Hide").map((c: any) => {
        const dbCert = vault.certifications.find(v => v.id === c.id)
        return {
          title: dbCert?.title,
          issuer: dbCert?.issuer
        }
      })
    }

    // 3. Build baseline resume from raw vault (before AI optimization) for Before/After comparison
    const baselineResume = {
      summary: vault.professionalSummary || "",
      experience: vault.experiences.map(e => ({
        company: e.company,
        position: e.position,
        startDate: e.startDate.toISOString().split("T")[0],
        endDate: e.endDate ? e.endDate.toISOString().split("T")[0] : null,
        isCurrent: e.isCurrent,
        responsibilities: (e.responsibilities || []).map((r: any) => ({ text: r })),
        technologies: e.technologies || []
      })),
      projects: vault.projects.map(p => ({
        name: p.name,
        role: p.role,
        description: p.problem ? `${p.problem} ${p.solution || ""}`.trim() : null,
        responsibilities: (p.responsibilities || []).map((r: any) => r),
        technologies: p.technologies || []
      })),
      skills: (() => {
        const grouped: Record<string, string[]> = {}
        for (const s of vault.skills) {
          const cat = s.category || "General"
          if (!grouped[cat]) grouped[cat] = []
          grouped[cat].push(s.name)
        }
        return Object.entries(grouped).map(([categoryLabel, items]) => ({ categoryLabel, items }))
      })(),
      education: vault.education.map(e => ({ degree: e.degree, college: e.college, year: e.year })),
      certifications: vault.certifications.map(c => ({ title: c.title, issuer: c.issuer }))
    }

    const baselineAts = calculateATSScore(
      baselineResume,
      plan.job.extractedSkills,
      plan.job.extractedKeywords
    )

    // 4. ATS Scoring on OPTIMIZED resume
    const atsAnalysis = calculateATSScore(
      finalResume, 
      plan.job.extractedSkills, 
      plan.job.extractedKeywords
    )

    // 5. Persistence to GeneratedResume
    const generated = await db.generatedResume.create({
      data: {
        userId: dbUser.id,
        jobId: plan.jobId,
        templateId: templateId || null,
        title: `${plan.job.company || 'Tailored'} Resume`,
        structuredContent: finalResume,
        atsScore: atsAnalysis.atsScore,
        originalAtsScore: baselineAts.atsScore,
        keywordMatch: atsAnalysis.keywordMatch,
        skillsMatch: atsAnalysis.skillsMatch,
        reqMatch: atsAnalysis.reqMatch,
        missingKeywords: atsAnalysis.missingKeywords,
        strengths: atsAnalysis.strengths,
        weaknesses: atsAnalysis.weaknesses,
        suggestions: atsAnalysis.suggestions
      }
    })

    return { success: true, resumeId: generated.id }
  } catch (error: any) {
    console.error("Apply Optimization Plan Error:", error)
    return { error: error.message || "Failed to apply optimization plan." }
  }
}


