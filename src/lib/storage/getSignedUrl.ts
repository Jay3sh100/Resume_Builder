import { createClient } from "@/utils/supabase/server"

/**
 * Generates a signed URL for a file stored in a private Supabase bucket.
 * The URL will be valid for 1 hour (3600 seconds).
 */
export async function getResumeSignedUrl(path: string): Promise<{ signedUrl?: string, error?: string }> {
  try {
    const supabase = await createClient()
    
    // Create a signed URL valid for 3600 seconds (1 hour)
    const { data, error } = await supabase.storage
      .from("resumes")
      .createSignedUrl(path, 3600)

    if (error) {
      console.error("Signed URL generation failed:", error)
      return { error: error.message }
    }

    if (!data?.signedUrl) {
      return { error: "Failed to generate signed URL" }
    }

    return { signedUrl: data.signedUrl }
  } catch (error: any) {
    console.error("Storage Error:", error)
    return { error: error.message || "An unexpected error occurred" }
  }
}
