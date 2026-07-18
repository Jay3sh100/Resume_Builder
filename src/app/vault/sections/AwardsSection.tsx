"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { saveAward, deleteAward } from "@/app/actions/vault"
import { Trash2 } from "lucide-react"

export function AwardsSection({ profile }: { profile: any }) {
  const [awards, setAwards] = useState(profile?.awards || [])
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset } = useForm()

  async function onSubmit(data: any) {
    setSaving(true)
    await saveAward(data)
    setAwards([...awards, { id: Date.now().toString(), ...data }])
    reset()
    setSaving(false)
  }

  async function handleDelete(id: string) {
    await deleteAward(id)
    setAwards(awards.filter((a: any) => a.id !== id))
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Awards</h2>
      <div className="space-y-4 mb-6">
        {awards.map((a: any) => (
          <div key={a.id} className="p-4 border rounded-xl bg-card flex justify-between items-start">
            <div>
              <h3 className="font-semibold">{a.title}</h3>
              <p className="text-sm text-[#64748B]">{a.issuer} • {a.year}</p>
            </div>
            <button onClick={() => handleDelete(a.id)} className="text-[#EF4444] hover:bg-red-50 p-1.5 rounded-md transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="p-4 border rounded-xl bg-[#F8FAFC] space-y-4 max-w-lg">
        <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Title</label><input {...register("title")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Issuer</label><input {...register("issuer")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
          <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Year</label><input {...register("year")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
        </div>
        <button type="submit" disabled={saving} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm disabled:opacity-50">
          {saving ? "Adding..." : "Add Award"}
        </button>
      </form>
    </div>
  )
}
