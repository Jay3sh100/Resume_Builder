const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkBuckets() {
  const { data, error } = await supabase.storage.listBuckets()
  if (error) {
    console.error("Error fetching buckets:", error)
    return
  }
  
  console.log("Bucket count:", data.length)
  if (data.length > 0) {
    data.forEach(b => console.log(`- ${b.name} (Public: ${b.public})`))
  } else {
    console.log("There are NO buckets created in this project at all.")
  }
  
  const resumesBucket = data.find(b => b.name === 'resumes')
  if (resumesBucket) {
    console.log("\n✅ 'resumes' bucket exists and is accessible!")
  } else {
    console.log("\n❌ 'resumes' bucket was NOT found.")
  }
}

checkBuckets()
