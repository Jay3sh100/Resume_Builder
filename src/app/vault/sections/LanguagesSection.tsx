"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { saveLanguage, deleteLanguage } from "@/app/actions/vault"

export function LanguagesSection({ profile }: { profile: any }) {
  const [langs, setLangs] = useState(profile?.languages || [])
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset } = useForm()

  async function onSubmit(data: any) {
    setSaving(true)
    await saveLanguage(data)
    setLangs([...langs, { id: Date.now().toString(), ...data }])
    reset()
    setSaving(false)
  }

  async function handleDelete(id: string) {
    await deleteLanguage(id)
    setLangs(langs.filter((l: any) => l.id !== id))
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Languages</h2>
      <div className="flex flex-wrap gap-2 mb-6">
        {langs.map((l: any) => (
          <div key={l.id} className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm flex items-center gap-2">
            {l.name} ({l.proficiency})
            <button onClick={() => handleDelete(l.id)} className="text-[#64748B] hover:text-destructive">&times;</button>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="p-4 border rounded-xl bg-[#F8FAFC] max-w-lg space-y-4">
        <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Language Name</label><input {...register("name")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
        <div>
          <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Proficiency</label>
          <select {...register("proficiency")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1">
            <option value="native">Native / Bilingual</option>
            <option value="fluent">Fluent</option>
            <option value="professional">Professional Working</option>
            <option value="conversational">Conversational</option>
            <option value="basic">Basic</option>
          </select>
        </div>
        <button type="submit" disabled={saving} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm disabled:opacity-50">
          {saving ? "Adding..." : "Add Language"}
        </button>
      </form>
    </div>
  )
}
