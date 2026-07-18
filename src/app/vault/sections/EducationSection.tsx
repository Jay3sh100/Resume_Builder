"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { saveEducation, deleteEducation } from "@/app/actions/vault"
import { Trash2 } from "lucide-react"

export function EducationSection({ profile }: { profile: any }) {
  const [edu, setEdu] = useState(profile?.education || [])
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset } = useForm()

  async function onSubmit(data: any) {
    setSaving(true)
    await saveEducation(data)
    setEdu([...edu, { id: Date.now().toString(), ...data }])
    reset()
    setSaving(false)
  }

  async function handleDelete(id: string) {
    await deleteEducation(id)
    setEdu(edu.filter((e: any) => e.id !== id))
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Education</h2>
      <div className="space-y-4 mb-6">
        {edu.map((e: any) => (
          <div key={e.id} className="p-4 border rounded-xl bg-card flex justify-between items-start">
            <div>
              <h3 className="font-semibold">{e.degree}</h3>
              <p className="text-sm text-[#64748B]">{e.college} • {e.year} {e.gpa && `• GPA: ${e.gpa}`}</p>
            </div>
            <button onClick={() => handleDelete(e.id)} className="text-[#EF4444] hover:bg-red-50 p-1.5 rounded-md transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="p-4 border rounded-xl bg-[#F8FAFC] space-y-4 max-w-lg">
        <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Degree</label><input {...register("degree")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
        <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">College</label><input {...register("college")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Year</label><input {...register("year")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
          <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">GPA</label><input {...register("gpa")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
        </div>
        <button type="submit" disabled={saving} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm disabled:opacity-50">
          {saving ? "Adding..." : "Add Education"}
        </button>
      </form>
    </div>
  )
}
