import * as z from "zod"

export const resumeOutputSchema = z.object({
  summary: z.string().describe("A tailored 2-3 sentence professional summary."),
  experience: z.array(z.object({
    company: z.string().optional().nullable(),
    position: z.string().optional().nullable(),
    startDate: z.string().optional().nullable(),
    endDate: z.string().optional().nullable(),
    isCurrent: z.boolean().optional().nullable(),
    responsibilities: z.array(z.object({
      text: z.string(),
      relevanceRank: z.number().optional().nullable().describe("Rank this bullet's relevance to the JD. 1 is most relevant, 2 is next, etc.")
    })).optional().nullable().describe("Rewritten, high-impact bullet points using strong verbs. Quantify ONLY if metrics existed in the source data. Must be sorted by most relevant first."),
    technologies: z.array(z.string()).optional().nullable().describe("List of tools and technologies used in this role.")
  })).optional().nullable(),
  projects: z.array(z.object({
    name: z.string().optional().nullable(),
    role: z.string().optional().nullable(),
    description: z.string().optional().nullable().describe("1-2 sentence description of the project problem and solution."),
    responsibilities: z.array(z.string()).optional().nullable().describe("Key contributions and outcomes."),
    technologies: z.array(z.string()).optional().nullable()
  })).optional().nullable(),
  skills: z.array(z.object({
    categoryLabel: z.string().optional().nullable().describe("A short human-readable label (e.g. 'Business Analysis', 'Technical', 'Agile & SDLC', 'Industry Experience') chosen based on what's relevant to the JD."),
    items: z.array(z.string()).optional().nullable().describe("List of selected skills under this category.")
  })).optional().nullable(),
  education: z.array(z.object({
    degree: z.string().optional().nullable(),
    college: z.string().optional().nullable(),
    year: z.string().optional().nullable()
  })).optional().nullable(),
  certifications: z.array(z.object({
    title: z.string().optional().nullable(),
    issuer: z.string().optional().nullable()
  })).optional().nullable()
})

export type ResumeOutput = z.infer<typeof resumeOutputSchema>

// Lenient schema — accepts the AI's output even if some fields are slightly off
export const optimizationPlanSchema = z.object({
  summary: z.any().optional(),
  experience: z.any().optional(),
  projects: z.any().optional(),
  skills: z.any().optional(),
  education: z.any().optional(),
  certifications: z.any().optional()
})

/**
 * Normalizes raw AI output into the exact shape the PlanReviewForm and applyOptimizationPlan expect.
 * This is the critical bridge between unpredictable AI JSON and our deterministic data model.
 */
export function normalizeOptimizationPlan(raw: any, vault: any): any {
  const validActions = ["Keep", "Rewrite", "Reorder", "Condense", "Hide"]
  const validSectionActions = ["Keep", "Hide"]

  const normalizeAction = (action: string, allowed: string[] = validActions) => {
    if (allowed.includes(action)) return action
    // Map common AI variants
    if (action === "Optimize" || action === "Improve") return "Rewrite"
    if (action === "Remove" || action === "Skip" || action === "Omit") return "Hide"
    if (action === "Retain" || action === "Maintain") return "Keep"
    if (action === "Shorten" || action === "Summarize") return "Condense"
    if (action === "Rearrange" || action === "Prioritize") return "Reorder"
    return allowed[0] // Default to first allowed value
  }

  // Normalize summary
  const rawSummary = raw.summary || {}
  const summary = {
    action: normalizeAction(rawSummary.action || "Keep", ["Keep", "Rewrite", "Condense", "Hide"]),
    originalText: rawSummary.originalText || rawSummary.original_text || rawSummary.original || vault?.professionalSummary || "",
    proposedText: rawSummary.proposedText || rawSummary.proposed_text || rawSummary.proposed || rawSummary.rewrittenText || null,
    reasoning: rawSummary.reasoning || rawSummary.reason || "No reasoning provided"
  }

  // Normalize experience
  const rawExperience = Array.isArray(raw.experience) ? raw.experience : []
  const experience = rawExperience.map((exp: any, idx: number) => {
    const vaultExp = vault?.experiences?.[idx]
    const rawBullets = Array.isArray(exp.bullets) ? exp.bullets : 
                       Array.isArray(exp.responsibilities) ? exp.responsibilities : []
    
    return {
      id: exp.id || vaultExp?.id || `exp-${idx}`,
      company: exp.company || vaultExp?.company || "Unknown",
      position: exp.position || exp.role || exp.title || vaultExp?.position || "Unknown",
      action: normalizeAction(exp.action || "Keep", validSectionActions),
      reasoning: exp.reasoning || exp.reason || "No reasoning provided",
      bullets: rawBullets.map((b: any, bIdx: number) => {
        if (typeof b === "string") {
          return {
            originalText: b,
            action: "Keep",
            proposedText: null,
            reasoning: "Kept as-is",
            suggestedOrder: bIdx + 1
          }
        }
        return {
          originalText: b.originalText || b.original_text || b.original || b.text || "",
          action: normalizeAction(b.action || "Keep"),
          proposedText: b.proposedText || b.proposed_text || b.proposed || b.rewrittenText || null,
          reasoning: b.reasoning || b.reason || "No reasoning provided",
          suggestedOrder: b.suggestedOrder || b.suggested_order || b.order || bIdx + 1
        }
      })
    }
  })

  // Normalize projects
  const rawProjects = Array.isArray(raw.projects) ? raw.projects : []
  const projects = rawProjects.map((proj: any, idx: number) => {
    const vaultProj = vault?.projects?.[idx]
    const rawBullets = Array.isArray(proj.bullets) ? proj.bullets :
                       Array.isArray(proj.responsibilities) ? proj.responsibilities : []
    
    return {
      id: proj.id || vaultProj?.id || `proj-${idx}`,
      name: proj.name || vaultProj?.name || "Unknown",
      action: normalizeAction(proj.action || "Keep", validSectionActions),
      reasoning: proj.reasoning || proj.reason || "No reasoning provided",
      bullets: rawBullets.map((b: any, bIdx: number) => {
        if (typeof b === "string") {
          return {
            originalText: b,
            action: "Keep",
            proposedText: null,
            reasoning: "Kept as-is",
            suggestedOrder: bIdx + 1
          }
        }
        return {
          originalText: b.originalText || b.original_text || b.original || b.text || "",
          action: normalizeAction(b.action || "Keep"),
          proposedText: b.proposedText || b.proposed_text || b.proposed || b.rewrittenText || null,
          reasoning: b.reasoning || b.reason || "No reasoning provided",
          suggestedOrder: b.suggestedOrder || b.suggested_order || b.order || bIdx + 1
        }
      })
    }
  })

  // Normalize skills
  const rawSkills = Array.isArray(raw.skills) ? raw.skills : []
  const skills = rawSkills.map((cat: any) => {
    const rawItems = Array.isArray(cat.items) ? cat.items :
                     Array.isArray(cat.skills) ? cat.skills : []
    return {
      categoryLabel: cat.categoryLabel || cat.category_label || cat.category || cat.name || "General",
      items: rawItems.map((item: any) => {
        if (typeof item === "string") {
          return { originalText: item, action: "Keep", reasoning: "Kept as-is" }
        }
        return {
          originalText: item.originalText || item.original_text || item.name || item.skill || item.text || "",
          action: normalizeAction(item.action || "Keep", validSectionActions),
          reasoning: item.reasoning || item.reason || "No reasoning provided"
        }
      })
    }
  })

  // Normalize education
  const rawEdu = Array.isArray(raw.education) ? raw.education : []
  const education = rawEdu.map((edu: any, idx: number) => {
    const vaultEdu = vault?.education?.[idx]
    return {
      id: edu.id || vaultEdu?.id || `edu-${idx}`,
      originalText: edu.originalText || edu.original_text || edu.text || 
                     (vaultEdu ? `${vaultEdu.degree} - ${vaultEdu.college}` : ""),
      action: normalizeAction(edu.action || "Keep", ["Keep", "Condense", "Hide"]),
      reasoning: edu.reasoning || edu.reason || "No reasoning provided"
    }
  })

  // Normalize certifications
  const rawCerts = Array.isArray(raw.certifications) ? raw.certifications : []
  const certifications = rawCerts.map((cert: any, idx: number) => {
    const vaultCert = vault?.certifications?.[idx]
    return {
      id: cert.id || vaultCert?.id || `cert-${idx}`,
      originalText: cert.originalText || cert.original_text || cert.text || cert.title ||
                     (vaultCert ? `${vaultCert.title} - ${vaultCert.issuer}` : ""),
      action: normalizeAction(cert.action || "Keep", validSectionActions),
      reasoning: cert.reasoning || cert.reason || "No reasoning provided"
    }
  })

  return { summary, experience, projects, skills, education, certifications }
}

export type OptimizationPlanOutput = ReturnType<typeof normalizeOptimizationPlan>

export const vaultImportSchema = z.object({
  fullName: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  linkedinUrl: z.string().optional().nullable(),
  portfolioUrl: z.string().optional().nullable(),
  githubUrl: z.string().optional().nullable(),
  professionalSummary: z.string().optional().nullable(),
  experiences: z.array(z.object({
    company: z.string().optional().nullable(),
    position: z.string().optional().nullable(),
    startDate: z.string().optional().nullable().describe("ISO format YYYY-MM-DD or Month YYYY"),
    endDate: z.string().optional().nullable().describe("ISO format or null if current"),
    isCurrent: z.boolean().optional().nullable(),
    responsibilities: z.array(z.string()).optional().nullable(),
    achievements: z.array(z.string()).optional().nullable(),
    technologies: z.array(z.string()).optional().nullable()
  })).optional().nullable(),
  projects: z.array(z.object({
    name: z.string().optional().nullable(),
    role: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    responsibilities: z.array(z.string()).optional().nullable(),
    technologies: z.array(z.string()).optional().nullable()
  })).optional().nullable(),
  skills: z.array(z.object({
    name: z.string(),
    category: z.string().optional().nullable().describe("Must be one of: technical, functional, soft, domain")
  })).optional().nullable(),
  education: z.array(z.object({
    degree: z.string().optional().nullable(),
    college: z.string().optional().nullable(),
    year: z.string().optional().nullable()
  })).optional().nullable(),
  certifications: z.array(z.object({
    title: z.string().optional().nullable(),
    issuer: z.string().optional().nullable()
  })).optional().nullable(),
  awards: z.array(z.object({
    title: z.string().optional().nullable(),
    issuer: z.string().optional().nullable(),
    year: z.string().optional().nullable()
  })).optional().nullable(),
  languages: z.array(z.object({
    name: z.string().optional().nullable(),
    proficiency: z.string().optional().nullable().describe("native | fluent | professional | conversational | basic")
  })).optional().nullable()
}).describe("VaultImport")

export type VaultImportOutput = z.infer<typeof vaultImportSchema>

export const jobDescriptionSchema = z.object({
  title: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  extractedSkills: z.array(z.string()).optional().nullable(),
  extractedTechnologies: z.array(z.string()).optional().nullable(),
  extractedResponsibilities: z.array(z.string()).optional().nullable(),
  extractedKeywords: z.array(z.string()).optional().nullable(),
  requiredExperience: z.string().optional().nullable(),
  niceToHaveSkills: z.array(z.string()).optional().nullable(),
  education: z.array(z.string()).optional().nullable(),
  certifications: z.array(z.string()).optional().nullable(),
  atsPriority: z.any().optional().nullable().describe("Record mapping keywords to priority (High/Med/Low)"),
  semanticKeywords: z.any().optional().nullable().describe("Record mapping categories to arrays of keywords")
}).describe("JobDescription")

export type JobDescriptionOutput = z.infer<typeof jobDescriptionSchema>
