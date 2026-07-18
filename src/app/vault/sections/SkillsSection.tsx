"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { saveSkill, deleteSkill, saveCertification, deleteCertification } from "@/app/actions/vault"
import { Trash2 } from "lucide-react"

// Simplified Skills Section
export function SkillsSection({ profile }: { profile: any }) {
  const [skills, setSkills] = useState(profile?.skills || [])
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset } = useForm()

  async function onSubmit(data: any) {
    setSaving(true)
    await saveSkill(data)
    // Optimistic UI updates
    setSkills([...skills, { id: Date.now().toString(), ...data }])
    reset()
    setSaving(false)
  }

  async function handleDelete(id: string) {
    await deleteSkill(id)
    setSkills(skills.filter((s: any) => s.id !== id))
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Skills</h2>
      <div className="flex flex-wrap gap-2 mb-6">
        {skills.map((skill: any) => (
          <div key={skill.id} className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm flex items-center gap-2">
            {skill.name} ({skill.category})
            <button onClick={() => handleDelete(skill.id)} className="text-[#64748B] hover:text-destructive">&times;</button>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="p-4 border rounded-xl bg-[#F8FAFC] max-w-lg space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Skill Name</label>
          <input {...register("name")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Category</label>
          <select {...register("category")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1">
            <option value="technical">Technical</option>
            <option value="functional">Functional</option>
            <option value="soft">Soft Skill</option>
            <option value="domain">Domain Knowledge</option>
          </select>
        </div>
        <button type="submit" disabled={saving} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm disabled:opacity-50">
          {saving ? "Adding..." : "Add Skill"}
        </button>
      </form>
    </div>
  )
}


