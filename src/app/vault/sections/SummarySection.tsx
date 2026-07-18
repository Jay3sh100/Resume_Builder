"use client"

import { useForm } from "react-hook-form"
import { useState } from "react"
import { saveSummary } from "@/app/actions/vault"

export function SummarySection({ profile }: { profile: any }) {
  const [saving, setSaving] = useState(false)
  
  const { register, handleSubmit, formState: { isDirty } } = useForm({
    defaultValues: {
      professionalSummary: profile?.professionalSummary || "",
    }
  })

  async function onSubmit(data: any) {
    if (!isDirty) return
    setSaving(true)
    await saveSummary(data)
    setSaving(false)
  }


  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Professional Summary</h2>
        <div className="flex items-center gap-4">
          {saving && <span className="text-[12px] text-[#64748B] animate-pulse">Saving...</span>}
        </div>
      </div>

      <form onBlur={handleSubmit(onSubmit)}>
        <p className="text-sm text-[#64748B] mb-4">
          Write a concise overview of your career, or paste your existing summary and let our AI refine it based on the facts in your Vault.
        </p>
        <textarea 
          {...register("professionalSummary")} 
          rows={10} 
          className="flex w-full rounded-md border bg-white px-3 py-2 text-sm leading-relaxed"
          placeholder="I am a software engineer with 5+ years of experience..."
        />
      </form>
      <p className="text-[12px] text-[#64748B] mt-4">Changes save automatically when you click outside the text box.</p>
    </div>
  )
}
