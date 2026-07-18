"use client"

import { useForm } from "react-hook-form"
import { useState } from "react"
import { savePersonal } from "@/app/actions/vault"

export function PersonalSection({ profile }: { profile: any }) {
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, formState: { isDirty } } = useForm({
    defaultValues: {
      fullName: profile?.fullName || "",
      email: profile?.user?.email || "",
      phone: profile?.phone || "",
      location: profile?.location || "",
      portfolioUrl: profile?.portfolioUrl || "",
      linkedinUrl: profile?.linkedinUrl || "",
      githubUrl: profile?.githubUrl || "",
    }
  })

  async function onSubmit(data: any) {
    if (!isDirty) return
    setSaving(true)
    const { email, ...payload } = data
    await savePersonal(payload)
    setSaving(false)
  }


  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Personal Information</h2>
        {saving && <span className="text-[12px] text-[#64748B] animate-pulse">Saving...</span>}
      </div>

      <form 
        onBlur={handleSubmit(onSubmit)} 
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <div className="space-y-2">
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Full Name</label>
          <input {...register("fullName")} className="input-premium" />
        </div>

        <div className="space-y-2">
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Email</label>
          <input {...register("email")} disabled className="input-premium bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed" />
        </div>

        <div className="space-y-2">
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Phone Number</label>
          <input {...register("phone")} className="input-premium" />
        </div>

        <div className="space-y-2">
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Location (City, State)</label>
          <input {...register("location")} className="input-premium" />
        </div>

        <div className="space-y-2 md:col-span-2 mt-4 pt-4 border-t">
          <h3 className="text-[14px] font-semibold text-[#111827] mb-2">Web Presence</h3>
        </div>

        <div className="space-y-2">
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">LinkedIn URL</label>
          <input {...register("linkedinUrl")} className="input-premium" placeholder="https://linkedin.com/in/..." />
        </div>

        <div className="space-y-2">
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">GitHub URL</label>
          <input {...register("githubUrl")} className="input-premium" placeholder="https://github.com/..." />
        </div>

        <div className="space-y-2">
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Portfolio URL</label>
          <input {...register("portfolioUrl")} className="input-premium" placeholder="https://..." />
        </div>
      </form>
      <p className="text-[12px] text-[#64748B] mt-8">Changes save automatically when you click outside a field.</p>
    </div>
  )
}
