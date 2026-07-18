import { ResumeOutput } from "./ai/schema"

export interface ATSResult {
  atsScore: number
  keywordMatch: Record<string, boolean>
  skillsMatch: Record<string, boolean>
  reqMatch: Record<string, boolean>
  missingKeywords: string[]
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
}

export function calculateATSScore(
  resume: ResumeOutput, 
  requiredSkills: string[], 
  jobKeywords: string[]
): ATSResult {
  
  // 1. Flatten the resume into a single searchable text corpus
  // Convert everything to lowercase for case-insensitive matching
  const corpus = [
    resume.summary || "",
    ...(resume.experience || []).map(e => (e.company || "") + " " + (e.position || "") + " " + (e.responsibilities || []).map((r: any) => r.text || r).join(" ") + " " + (e.technologies || []).join(" ")),
    ...(resume.projects || []).map(p => (p.name || "") + " " + (p.role || "") + " " + (p.description || "") + " " + (p.responsibilities || []).map((r: any) => r.text || r).join(" ") + " " + (p.technologies || []).join(" ")),
    ...(resume.skills || []).map(s => (s.categoryLabel || "") + " " + (s.items || []).join(" ")),
    ...(resume.education || []).map(e => (e.degree || "") + " " + (e.college || "")),
    ...(resume.certifications || []).map(c => (c.title || "") + " " + (c.issuer || ""))
  ].join(" ").toLowerCase()

  // 2. Combine required skills and keywords for tracking
  const allTargets = Array.from(new Set([...requiredSkills, ...jobKeywords]))
    .map(k => k.trim().toLowerCase())
    .filter(k => k.length > 0)

  if (allTargets.length === 0) {
    return {
      atsScore: 85, // Default good score if JD was too vague to extract keywords
      keywordMatch: {},
      skillsMatch: {},
      reqMatch: {},
      missingKeywords: [],
      strengths: ["Resume is well-structured."],
      weaknesses: ["Job description lacked specific keywords to match against."],
      suggestions: ["Review the original job posting for implicit requirements."]
    }
  }

  // 3. Perform deterministic matching
  let matchedCount = 0
  const keywordMatch: Record<string, boolean> = {}
  const skillsMatch: Record<string, boolean> = {}
  const reqMatch: Record<string, boolean> = {}
  const missingKeywords: string[] = []

  const cleanSkills = requiredSkills.map(k => k.trim().toLowerCase()).filter(Boolean)
  const cleanKeywords = jobKeywords.map(k => k.trim().toLowerCase()).filter(Boolean)

  for (const target of allTargets) {
    const isMatched = corpus.includes(target)
    keywordMatch[target] = isMatched
    
    if (cleanSkills.includes(target)) {
      skillsMatch[target] = isMatched
    }
    
    if (cleanKeywords.includes(target)) {
      reqMatch[target] = isMatched
    }
    
    if (isMatched) {
      matchedCount++
    } else {
      missingKeywords.push(target)
    }
  }

  // 4. Calculate Score
  const matchPercentage = matchedCount / allTargets.length
  
  // Base score 40 + up to 60 points for keywords
  let score = Math.round(40 + (matchPercentage * 60))
  
  // Penalty for short resume (under 200 words)
  const wordCount = corpus.split(/\s+/).length
  if (wordCount < 200) score = Math.max(0, score - 15)

  // 5. Generate Strengths, Weaknesses, Suggestions
  const strengths: string[] = []
  const weaknesses: string[] = []
  const suggestions: string[] = []

  if (matchPercentage >= 0.8) {
    strengths.push("Excellent keyword coverage. You match the core requirements of this role.")
  } else if (matchPercentage >= 0.5) {
    strengths.push("Good baseline keyword coverage, but room for optimization.")
  } else {
    weaknesses.push("Low keyword match. Your resume may be filtered out by ATS.")
  }

  if (wordCount >= 400 && wordCount <= 800) {
    strengths.push("Optimal length (400-800 words). Easy for both ATS and humans to read.")
  } else if (wordCount < 400) {
    weaknesses.push("Resume is quite brief. Consider adding more detail to your experiences.")
  } else {
    weaknesses.push("Resume is very dense. Ensure you are focusing only on relevant details.")
  }

  if (missingKeywords.length > 0) {
    const topMissing = missingKeywords.slice(0, 3)
    suggestions.push(`Try to naturally incorporate missing skills: ${topMissing.join(", ")}.`)
  }

  if (resume.summary && resume.summary.length > 0) {
    strengths.push("Professional summary is present and tailored.")
  }

  return {
    atsScore: score,
    keywordMatch,
    skillsMatch,
    reqMatch,
    missingKeywords,
    strengths,
    weaknesses,
    suggestions
  }
}
