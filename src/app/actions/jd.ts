"use server"

import { createClient } from "@/utils/supabase/server"
import { db } from "@/lib/db"
import { callOpenRouterWithRetry } from "@/lib/ai/client"
import { jobDescriptionSchema } from "@/lib/ai/schema"
import mammoth from "mammoth"
import { incrementApiUsage, checkRateLimit } from "./settings"

export async function parseJobDescription(formData: FormData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: "You must be logged in to parse a job description." }
    }

    const dbUser = await db.user.findUnique({ where: { supabaseId: user.id } })
    if (!dbUser) return { error: "User not found" }

    await checkRateLimit(dbUser.id)

    const file = formData.get("file") as File | null
    const text = formData.get("text") as string | null

    let rawContent = ""

    if (file && file.size > 0) {
      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      
      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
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
        const result = await mammoth.extractRawText({ buffer })
        rawContent = result.value
      } else {
        return { error: "Unsupported file type. Please upload a PDF or DOCX." }
      }
    } else if (text && text.trim().length > 0) {
      rawContent = text.trim()
    } else {
      return { error: "Please provide either a file or paste raw text." }
    }

    if (rawContent.length < 50) {
      return { error: "The provided content is too short to be a valid job description." }
    }

    // Call AI to extract structured data
    const systemPrompt = `You are an expert ATS (Applicant Tracking System) parser.
Your task is to analyze the following job description and extract key information into a strict JSON format.
DO NOT output any markdown, explanations, or wrapper text. Output ONLY valid JSON.

JSON Schema:
{
  "title": "Job Title (string)",
  "company": "Company Name (string, or null if not found)",
  "extractedSkills": ["Array of core technical/hard skills required"],
  "extractedResponsibilities": ["Array of main responsibilities"],
  "extractedKeywords": ["Array of important ATS keywords (methodologies, domain knowledge, soft skills)"],
  "requiredExperience": "Brief string describing experience level (e.g., '5+ years', 'Entry level')",
  "niceToHaveSkills": ["Array of preferred/bonus skills"]
}`

    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Here is the raw job description:\n\n${rawContent}` }
    ]

    // AI Call with Retry
    const parsedJson = await callOpenRouterWithRetry(messages, jobDescriptionSchema)

    if (!dbUser) {
      return { error: "Database user not found." }
    }

    const jd = await db.jobDescription.create({
      data: {
        userId: dbUser.id,
        rawContent: rawContent,
        title: parsedJson.title || "Unknown Title",
        company: parsedJson.company || "Unknown Company",
        extractedSkills: parsedJson.extractedSkills || [],
        extractedResponsibilities: parsedJson.extractedResponsibilities || [],
        extractedKeywords: parsedJson.extractedKeywords || [],
        requiredExperience: parsedJson.requiredExperience || null,
        niceToHaveSkills: parsedJson.niceToHaveSkills || []
      }
    })

    // Track API Usage
    await incrementApiUsage(dbUser.id)

    return { success: true, id: jd.id }

  } catch (error: any) {
    console.error("Parse JD Error:", error)
    return { error: error.message || "An unexpected error occurred while parsing." }
  }
}
