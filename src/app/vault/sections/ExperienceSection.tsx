"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { saveExperience, deleteExperience, reorderExperiences } from "@/app/actions/vault"
import { Trash2 } from "lucide-react"

export function ExperienceSection({ profile }: { profile: any }) {
  const [experiences, setExperiences] = useState(
    [...(profile?.experiences || [])].sort((a: any, b: any) => a.order - b.order)
  )
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, reset } = useForm()

  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return

    const items = Array.from(experiences)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)

    setExperiences(items)
    await reorderExperiences(items.map((it: any, i) => ({ id: it.id, order: i })))
  }

  function startEdit(exp: any) {
    setEditingId(exp.id)
    reset({
      company: exp.company,
      position: exp.position,
      startDate: new Date(exp.startDate).toISOString().substring(0,10),
      endDate: exp.endDate ? new Date(exp.endDate).toISOString().substring(0,10) : "",
      isCurrent: exp.isCurrent,
      responsibilities: exp.responsibilities.join("\n"),
      achievements: exp.achievements.join("\n"),
      tools: exp.tools.join(", "),
      technologies: exp.technologies.join(", "),
      domain: exp.domain || "",
      methodology: exp.methodology || "",
      teamSize: exp.teamSize || "",
      stakeholders: exp.stakeholders || "",
      metrics: exp.metrics || ""
    })
  }

  async function onSave(data: any) {
    setSaving(true)
    const payload = {
      ...data,
      id: editingId === 'new' ? undefined : editingId,
      responsibilities: data.responsibilities.split("\n").filter(Boolean),
      achievements: data.achievements.split("\n").filter(Boolean),
      tools: data.tools.split(",").map((t: string) => t.trim()).filter(Boolean),
      technologies: data.technologies.split(",").map((t: string) => t.trim()).filter(Boolean),
    }

    await saveExperience(payload)
    
    // We should ideally refetch from parent or trigger a refresh. For now we just close the modal.
    // The server action revalidates the path, so the parent will get new data on next render.
    setEditingId(null)
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (confirm("Are you sure you want to delete this experience?")) {
      await deleteExperience(id)
      setExperiences(experiences.filter((e: any) => e.id !== id))
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Experience</h2>
        <button 
          onClick={() => { reset({}); setEditingId("new"); }}
          className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md"
        >
          Add Experience
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="experiences">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
              {experiences.map((exp: any, index: number) => (
                <Draggable key={exp.id} draggableId={exp.id} index={index}>
                  {(provided) => (
                    <div 
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className="border rounded-xl bg-card p-4 flex gap-4 items-start"
                    >
                      <div {...provided.dragHandleProps} className="mt-1 cursor-grab text-[#64748B]">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 6h.01M16 6h.01M8 12h.01M16 12h.01M8 18h.01M16 18h.01"/></svg>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold">{exp.position}</h3>
                            <p className="text-sm text-[#64748B]">{exp.company}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button onClick={() => startEdit(exp)} className="text-sm text-primary font-medium hover:underline">Edit</button>
                            <button onClick={() => handleDelete(exp.id)} className="text-sm text-[#EF4444] font-medium hover:underline flex items-center gap-1">
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {editingId && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border shadow-xl p-6">
            <h3 className="text-xl font-bold mb-4">{editingId === 'new' ? 'New Experience' : 'Edit Experience'}</h3>
            <form onSubmit={handleSubmit(onSave)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Company</label>
                  <input {...register("company")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Position</label>
                  <input {...register("position")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Start Date</label>
                  <input type="date" {...register("startDate")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">End Date</label>
                  <input type="date" {...register("endDate")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Domain / Industry</label>
                  <input {...register("domain")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Team Size</label>
                  <input {...register("teamSize")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Responsibilities (One per line)</label>
                <textarea {...register("responsibilities")} rows={3} className="flex w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Achievements (One per line)</label>
                <textarea {...register("achievements")} rows={3} className="flex w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Tools (Comma separated)</label>
                  <input {...register("tools")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">Technologies (Comma separated)</label>
                  <input {...register("technologies")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" />
                </div>
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 border rounded-md text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm disabled:opacity-50">
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
