export async function callOpenRouter(messages: { role: string, content: string }[], schema?: any) {
  const openRouterKey = process.env.OPENROUTER_API_KEY
  const geminiKey = process.env.GEMINI_API_KEY

  if (!openRouterKey && !geminiKey && process.env.NODE_ENV !== "development") {
    throw new Error("Both OPENROUTER_API_KEY and GEMINI_API_KEY are missing in your environment variables.")
  }

  // SMART LOCAL DEV BYPASS (NO API KEY REQUIRED)
  if (!openRouterKey && !geminiKey) {
    if (process.env.NODE_ENV === "development") {
      console.log("No API keys found. Using Smart Local Engine to generate response instantly...")
      await new Promise(r => setTimeout(r, 500))

      if (schema?.description === "JobDescription") {
        const jd = {
          title: "Parsed Job Title",
          company: "Parsed Company",
          extractedSkills: ["React", "Next.js", "TypeScript"],
          extractedTechnologies: ["AWS", "Vercel"],
          extractedResponsibilities: ["Develop applications", "Collaborate with team"],
          extractedKeywords: ["Agile", "Fast-paced"],
          requiredExperience: "3+ years",
          niceToHaveSkills: ["Docker"],
          education: ["B.S. Computer Science"],
          certifications: ["AWS Certified Developer"],
          atsPriority: { "high": ["React", "Next.js"], "medium": ["AWS"] },
          semanticKeywords: { "Frontend": ["React", "Next.js"], "Cloud": ["AWS"] }
        }
        return { choices: [{ message: { content: JSON.stringify(jd) } }] }
      }

      if (schema?.description === "VaultImport") {
        throw new Error("Smart Local Engine cannot parse raw PDFs into a Vault. Please manually fill your Vault or provide an API key.")
      }

      // Resume Generation
      const promptText = messages.find(m => m.role === "user")?.content || "";
      const vaultStart = promptText.indexOf("Candidate's Career Vault (Source of Truth):\n---\n");
      const vaultEnd = promptText.indexOf("\n---\n\nTask:");
      
      if (vaultStart !== -1 && vaultEnd !== -1) {
        const vaultJson = promptText.substring(vaultStart + 48, vaultEnd);
        try {
          const vault = JSON.parse(vaultJson);
          
          const resumeData = {
            summary: vault.professionalSummary || "A tailored professional summary generated instantly by the Smart Local Engine.",
            experience: (vault.experiences || []).map((exp: any) => ({
              company: exp.company,
              position: exp.position,
              startDate: exp.startDate,
              endDate: exp.endDate || null,
              isCurrent: exp.isCurrent,
              responsibilities: (exp.responsibilities || []).map((r: string, i: number) => ({
                text: r,
                relevanceRank: i + 1
              })),
              technologies: exp.technologies || []
            })),
            projects: (vault.projects || []).map((p: any) => ({
              name: p.name,
              role: p.role || null,
              description: p.solution || p.problem || "Project description",
              responsibilities: p.responsibilities || [],
              technologies: p.technologies || []
            })),
            skills: [
              {
                categoryLabel: "Core Competencies",
                items: (vault.skills || []).map((s: any) => s.name)
              }
            ],
            education: (vault.education || []).map((e: any) => ({
              degree: e.degree,
              college: e.college,
              year: e.year
            })),
            certifications: (vault.certifications || []).map((c: any) => ({
              title: c.title,
              issuer: c.issuer || null
            }))
          }
          return { choices: [{ message: { content: JSON.stringify(resumeData) } }] }
        } catch (e) {
          console.error("Smart Local Engine failed to parse vault:", e)
        }
      }
      
      throw new Error("Failed to generate resume locally. Please provide an API key.")
    }
  }

  if (geminiKey && !openRouterKey) {
    // Convert messages to Gemini format
    let systemInstruction;
    const contents = [];
    
    for (const m of messages) {
      if (m.role === "system") {
        systemInstruction = { parts: [{ text: m.content }] };
      } else {
        contents.push({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }]
        });
      }
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction,
        contents,
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    // Map Gemini response back to OpenRouter format for compatibility
    return {
      choices: [
        {
          message: {
            content: data.candidates[0].content.parts[0].text
          }
        }
      ]
    };
  }

  // Fallback to OpenRouter if OPENROUTER_API_KEY is provided
  const model = process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash"
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${openRouterKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": appUrl,
      "X-Title": "ResumePilot AI"
    },
    body: JSON.stringify({
      model: model,
      messages: messages,
      max_tokens: 16000,
      response_format: { type: "json_object" }
    })
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`OpenRouter API error: ${response.status} - ${errText}`)
  }

  const data = await response.json()
  return data
}

/**
 * Extracts a JSON object from a string that might contain markdown fences or prose.
 */
export function extractJson(rawContent: string): any {
  // First, strip markdown fences if they exist
  let cleaned = rawContent.replace(/```json/g, "").replace(/```/g, "").trim()
  
  // Find the first { and last }
  const startIdx = cleaned.indexOf("{")
  const endIdx = cleaned.lastIndexOf("}")

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1)
  }

  // Try direct parse first
  try {
    return JSON.parse(cleaned)
  } catch (e) {
    // Attempt common repairs:
    // 1. Remove trailing commas before } or ]
    let repaired = cleaned.replace(/,\s*([}\]])/g, '$1')
    // 2. Remove any control characters except newline/tab
    repaired = repaired.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
    try {
      return JSON.parse(repaired)
    } catch (e2) {
      // 3. If truncated, try to close open braces/brackets
      let openBraces = 0
      let openBrackets = 0
      let inString = false
      let escape = false
      for (const ch of repaired) {
        if (escape) { escape = false; continue }
        if (ch === '\\') { escape = true; continue }
        if (ch === '"') { inString = !inString; continue }
        if (inString) continue
        if (ch === '{') openBraces++
        if (ch === '}') openBraces--
        if (ch === '[') openBrackets++
        if (ch === ']') openBrackets--
      }
      // Close any still-open strings, remove trailing comma
      let truncRepaired = repaired.replace(/,\s*$/, '')
      if (inString) truncRepaired += '"'
      for (let i = 0; i < openBrackets; i++) truncRepaired += ']'
      for (let i = 0; i < openBraces; i++) truncRepaired += '}'
      return JSON.parse(truncRepaired)
    }
  }
}

/**
 * Wraps callOpenRouter with aggressive JSON extraction and a 1-pass retry loop.
 */
export async function callOpenRouterWithRetry(
  messages: { role: string, content: string }[],
  schema?: any // Optional Zod schema
) {


  let response = await callOpenRouter(messages, schema)
  let rawContent = response.choices[0].message.content

  let parsedData
  let validationError = null

  try {
    parsedData = extractJson(rawContent)
    if (schema) {
      const val = schema.safeParse(parsedData)
      if (!val.success) {
        validationError = val.error.toString()
      } else {
        parsedData = val.data
      }
    }
  } catch (e: any) {
    validationError = e.message || "Failed to parse JSON"
  }

  // 1st Retry
  if (validationError) {
    console.warn("AI JSON parse/validation failed on first pass. Attempting retry 1...", validationError)
    
    messages.push({ role: "assistant", content: rawContent })
    messages.push({ 
      role: "user", 
      content: `The JSON you provided failed to parse or validate. Fix this error and return ONLY valid JSON. No markdown. No explanation.\nError details:\n${validationError}` 
    })

    response = await callOpenRouter(messages, schema)
    rawContent = response.choices[0].message.content

    try {
      parsedData = extractJson(rawContent)
      if (schema) {
        const val = schema.safeParse(parsedData)
        if (!val.success) {
          validationError = val.error.toString()
        } else {
          parsedData = val.data
          validationError = null
        }
      } else {
        validationError = null
      }
    } catch (e: any) {
      validationError = e.message || "Failed to parse JSON on retry 1"
    }
  }

  // 2nd Retry (last chance)
  if (validationError) {
    console.warn("AI JSON retry 1 failed. Attempting final retry 2...", validationError)
    
    messages.push({ role: "assistant", content: rawContent })
    messages.push({ 
      role: "user", 
      content: `CRITICAL: Your response STILL failed JSON validation. This is your LAST attempt. Return ONLY the raw JSON object. Zero prose. Zero markdown fences. Just the { ... } object.\nError: ${validationError}` 
    })

    response = await callOpenRouter(messages, schema)
    rawContent = response.choices[0].message.content

    try {
      parsedData = extractJson(rawContent)
      if (schema) {
        const val = schema.safeParse(parsedData)
        if (!val.success) {
          throw new Error(val.error.toString())
        } else {
          parsedData = val.data
        }
      }
    } catch (e: any) {
      console.error("AI JSON Final Retry Failed. Raw Output:", rawContent?.substring(0, 500))
      throw new Error("The AI response couldn't be processed into valid JSON. Please try again.")
    }
  }

  return parsedData
}
