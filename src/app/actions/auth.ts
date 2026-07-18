"use server"

import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"

export async function login(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const supabase = await createClient()

  // BYPASS AUTHENTICATION
  // const { error } = await supabase.auth.signInWithPassword({
  //   email,
  //   password,
  // })

  // if (error) {
  //   return { error: error.message }
  // }

  redirect("/vault")
}

export async function signup(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const name = formData.get("name") as string
  const supabase = await createClient()

  // BYPASS AUTHENTICATION
  // const { error } = await supabase.auth.signUp({
  //   email,
  //   password,
  //   options: {
  //     data: {
  //       full_name: name,
  //     },
  //     emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
  //   }
  // })

  // if (error) {
  //   return { error: error.message }
  // }

  redirect("/vault")
}

export async function resetPassword(formData: FormData) {
  const email = formData.get("email") as string
  const supabase = await createClient()

  // BYPASS AUTHENTICATION
  // const { error } = await supabase.auth.resetPasswordForEmail(email, {
  //   redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/update-password`,
  // })

  // if (error) {
  //   return { error: error.message }
  // }

  return { success: "Password reset link sent to your email." }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

export async function loginWithGoogle(formData?: FormData) {
  const supabase = await createClient()
  // BYPASS AUTHENTICATION
  // const { data, error } = await supabase.auth.signInWithOAuth({
  //   provider: 'google',
  //   options: {
  //     redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
  //   },
  // })

  // if (data.url) {
  //   redirect(data.url)
  // }
  
  // if (error) {
  //   return { error: error.message }
  // }

  redirect("/vault")
}
