"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { saveSkill, deleteSkill } from "../actions/vault"
import { useState } from "react"

const skillSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Skill name is required"),
  category: z.string().optional()
})

export default function SkillList({ initialData }: { initialData: any[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof skillSchema>>({
    resolver: zodResolver(skillSchema)
  })

  async function onSubmit(values: z.infer<typeof skillSchema>) {
    setLoading(true)
    await saveSkill({ ...values, category: values.category || "technical" })
    setLoading(false)
    setIsAdding(false)
    form.reset()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {initialData.map(skill => (
          <div key={skill.id} className="inline-flex items-center gap-2 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">
            {skill.name}
            <button 
              className="text-muted-foreground hover:text-destructive"
              onClick={() => deleteSkill(skill.id)}
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      {isAdding ? (
        <form onSubmit={form.handleSubmit(onSubmit)} className="p-4 border rounded-xl bg-muted/50 max-w-sm space-y-4">
          <div>
            <label className="text-sm font-medium">Skill Name</label>
            <input {...form.register("name")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" placeholder="e.g. React.js" />
          </div>
          <div>
            <label className="text-sm font-medium">Category (Optional)</label>
            <input {...form.register("category")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" placeholder="e.g. Frontend" />
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 border rounded-md text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              {loading ? "Adding..." : "Add"}
            </button>
          </div>
        </form>
      ) : (
        <button onClick={() => setIsAdding(true)} className="px-4 py-2 border border-dashed rounded-xl w-full max-w-sm text-muted-foreground hover:bg-muted/50 transition-colors">
          + Add Skill
        </button>
      )}
    </div>
  )
}
