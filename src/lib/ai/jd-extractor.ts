import { callOpenRouter } from "./client"
import { jobDescriptionSchema, JobDescriptionOutput } from "./schema"
import { zodToJsonSchema } from "zod-to-json-schema"

export async function extractJobDescriptionData(rawText: string): Promise<JobDescriptionOutput> {
  const jsonSchema = zodToJsonSchema(jobDescriptionSchema as any, "JobDescription")

  const systemPrompt = `You are a world-class Job Description Analyzer.
Your task is to parse a raw Job Description and extract highly structured metadata to be used in an ATS-optimization engine.

CRITICAL INSTRUCTIONS:
1. Extract the Job Title and Company accurately.
2. Identify all required and nice-to-have skills.
3. Identify required technologies, tools, or software.
4. Extract the core responsibilities as an array of strings.
5. Identify required education and certifications.
6. Extract key ATS keywords that a resume would need to pass automated screening.
7. For ATS priority, categorize the keywords into 'High', 'Medium', and 'Low' importance based on how frequently they appear or if they are mandatory requirements. Output a JSON object mapping these priorities.
8. Group all keywords semantically into logical categories (e.g., 'Frontend', 'Cloud', 'Soft Skills'). Output a JSON object mapping categories to string arrays.

OUTPUT FORMAT:
Return STRICT, VALID JSON that perfectly matches the required schema. Do NOT wrap the output in markdown (no \`\`\`json). Output nothing but the raw JSON object.

JSON Schema:
${JSON.stringify(jsonSchema, null, 2)}`

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Here is the raw Job Description:\n\n${rawText}` }
  ]

  try {
    const response = await callOpenRouter(messages, { description: "JobDescription" })
    
    // Parse the JSON string
    let parsedContent = response.choices[0].message.content
    
    // Remove markdown code blocks if the model ignored instructions
    parsedContent = parsedContent.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim()
    
    const parsedJson = JSON.parse(parsedContent)
    
    // Validate against the Zod schema
    const validatedData = jobDescriptionSchema.parse(parsedJson)
    return validatedData
  } catch (err: any) {
    console.error("JD Extraction Error:", err)
    throw new Error(`Failed to extract Job Description: ${err.message}`)
  }
}
