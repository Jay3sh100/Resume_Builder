import { extractJson } from "../src/lib/ai/client"

function runTests() {
  console.log("=== Running AI JSON Extraction Tests ===\n")

  const testCases = [
    {
      name: "Clean JSON",
      input: `{"title": "Software Engineer", "company": "Google"}`,
      expected: "Software Engineer"
    },
    {
      name: "Markdown Fences",
      input: `\`\`\`json\n{"title": "Software Engineer", "company": "Google"}\n\`\`\``,
      expected: "Software Engineer"
    },
    {
      name: "Conversational Prose with Fences",
      input: `Here is the parsed job description you requested:\n\n\`\`\`json\n{"title": "Software Engineer", "company": "Google"}\n\`\`\`\n\nLet me know if you need anything else!`,
      expected: "Software Engineer"
    },
    {
      name: "Conversational Prose WITHOUT Fences (Common free-model error)",
      input: `Sure, here's the data:\n{\n  "title": "Software Engineer",\n  "company": "Google"\n}\nHope this helps.`,
      expected: "Software Engineer"
    },
    {
      name: "Stray backticks inside JSON",
      input: `{"title": "Software \`Engineer\`", "company": "Google"}`,
      expected: "Software `Engineer`"
    }
  ]

  let passed = 0

  testCases.forEach((tc, index) => {
    try {
      const result = extractJson(tc.input)
      if (result.title === tc.expected) {
        console.log(`✅ Test ${index + 1} Passed: ${tc.name}`)
        passed++
      } else {
        console.error(`❌ Test ${index + 1} Failed: ${tc.name}`)
        console.error(`   Expected title: "${tc.expected}", got: "${result.title}"`)
      }
    } catch (e: any) {
      console.error(`❌ Test ${index + 1} Threw Error: ${tc.name}`)
      console.error(`   ${e.message}`)
    }
  })

  console.log(`\n=== Results: ${passed}/${testCases.length} Passed ===`)
  
  if (passed !== testCases.length) {
    process.exit(1)
  }
}

runTests()
