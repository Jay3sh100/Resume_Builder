"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { saveExperience, deleteExperience } from "../actions/vault"
import { useState } from "react"

const expSchema = z.object({
  id: z.string().optional(),
  company: z.string().min(1, "Company is required"),
  position: z.string().min(1, "Position is required"),
  domain: z.string().optional(),
  startDate: z.string().min(1, "Start Date is required"),
  endDate: z.string().optional(),
  isCurrent: z.boolean().optional(),
  responsibilities: z.string().min(1, "Responsibilities required"), // We will split by newline
  achievements: z.string().optional(),
  tools: z.string().optional(),
  technologies: z.string().optional()
})

export default function ExperienceList({ initialData }: { initialData: any[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof expSchema>>({
    resolver: zodResolver(expSchema),
    defaultValues: { isCurrent: false }
  })

  async function onSubmit(values: z.infer<typeof expSchema>) {
    setLoading(true)
    const payload = {
      ...values,
      responsibilities: values.responsibilities.split("\n").filter(x => x.trim()),
      achievements: values.achievements ? values.achievements.split("\n").filter(x => x.trim()) : [],
      tools: values.tools ? values.tools.split(",").map(x => x.trim()).filter(Boolean) : [],
      technologies: values.technologies ? values.technologies.split(",").map(x => x.trim()).filter(Boolean) : []
    }
    
    await saveExperience(payload as any)
    setLoading(false)
    setIsAdding(false)
    form.reset()
  }

  return (
    <div className="space-y-4">
      {initialData.map(exp => (
        <div key={exp.id} className="p-4 border rounded-xl bg-card">
          <div className="flex justify-between">
            <div>
              <h3 className="font-semibold text-lg">{exp.position}</h3>
              <p className="text-muted-foreground">{exp.company} • {new Date(exp.startDate).toLocaleDateString()} - {exp.isCurrent ? "Present" : exp.endDate ? new Date(exp.endDate).toLocaleDateString() : ""}</p>
            </div>
            <button 
              className="text-destructive text-sm"
              onClick={() => deleteExperience(exp.id)}
            >
              Delete
            </button>
          </div>
          <div className="mt-4">
            <h4 className="font-medium text-sm">Responsibilities:</h4>
            <ul className="list-disc pl-5 text-sm mt-1 text-muted-foreground space-y-1">
              {exp.responsibilities.map((r: string, i: number) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        </div>
      ))}

      {isAdding ? (
        <form onSubmit={form.handleSubmit(onSubmit)} className="p-4 border rounded-xl bg-muted/50 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Company</label>
              <input {...form.register("company")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Position</label>
              <input {...form.register("position")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Start Date (MM/DD/YYYY)</label>
              <input type="date" {...form.register("startDate")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">End Date</label>
              <input type="date" {...form.register("endDate")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Responsibilities (One per line)</label>
            <textarea {...form.register("responsibilities")} rows={4} className="flex w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Achievements (One per line)</label>
            <textarea {...form.register("achievements")} rows={3} className="flex w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Tools (Comma separated)</label>
              <input {...form.register("tools")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Technologies (Comma separated)</label>
              <input {...form.register("technologies")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 border rounded-md text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              {loading ? "Saving..." : "Save Experience"}
            </button>
          </div>
        </form>
      ) : (
        <button onClick={() => setIsAdding(true)} className="px-4 py-2 border border-dashed rounded-xl w-full text-muted-foreground hover:bg-muted/50 transition-colors">
          + Add Experience
        </button>
      )}
    </div>
  )
}
