"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { saveEducation, deleteEducation } from "../actions/vault"
import { useState } from "react"

const eduSchema = z.object({
  id: z.string().optional(),
  college: z.string().min(1, "College/School is required"),
  degree: z.string().min(1, "Degree is required"),
  year: z.string().min(1, "Year is required"),
  gpa: z.string().optional()
})

export default function EducationList({ initialData }: { initialData: any[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof eduSchema>>({
    resolver: zodResolver(eduSchema)
  })

  async function onSubmit(values: z.infer<typeof eduSchema>) {
    setLoading(true)
    await saveEducation(values)
    setLoading(false)
    setIsAdding(false)
    form.reset()
  }

  return (
    <div className="space-y-4">
      {initialData.map(edu => (
        <div key={edu.id} className="p-4 border rounded-xl bg-card">
          <div className="flex justify-between">
            <div>
              <h3 className="font-semibold text-lg">{edu.college}</h3>
              <p className="text-muted-foreground">{edu.degree}</p>
              <p className="text-sm text-muted-foreground mt-1">{edu.year}</p>
            </div>
            <button 
              className="text-destructive text-sm"
              onClick={() => deleteEducation(edu.id)}
            >
              Delete
            </button>
          </div>
          {edu.gpa && <p className="mt-2 text-sm text-muted-foreground">GPA: {edu.gpa}</p>}
        </div>
      ))}

      {isAdding ? (
        <form onSubmit={form.handleSubmit(onSubmit)} className="p-4 border rounded-xl bg-muted/50 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">School / College</label>
              <input {...form.register("college")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Degree (e.g. BS in Computer Science)</label>
              <input {...form.register("degree")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Graduation Year (or Expected)</label>
              <input {...form.register("year")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">GPA (Optional)</label>
              <input {...form.register("gpa")} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 border rounded-md text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              {loading ? "Saving..." : "Save Education"}
            </button>
          </div>
        </form>
      ) : (
        <button onClick={() => setIsAdding(true)} className="px-4 py-2 border border-dashed rounded-xl w-full text-muted-foreground hover:bg-muted/50 transition-colors">
          + Add Education
        </button>
      )}
    </div>
  )
}
