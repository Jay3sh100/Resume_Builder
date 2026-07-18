"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { saveProject, deleteProject, reorderProjects } from "@/app/actions/vault"
import { Trash2 } from "lucide-react"

export function ProjectsSection({ profile }: { profile: any }) {
  const [projects, setProjects] = useState(
    [...(profile?.projects || [])].sort((a: any, b: any) => a.order - b.order)
  )
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset } = useForm()

  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return
    const items = Array.from(projects)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)
    setProjects(items)
    await reorderProjects(items.map((it: any, i) => ({ id: it.id, order: i })))
  }

  function startEdit(proj: any) {
    setEditingId(proj.id)
    reset({
      name: proj.name,
      role: proj.role || "",
      problem: proj.problem || "",
      solution: proj.solution || "",
      responsibilities: proj.responsibilities?.join("\n") || "",
      technologies: proj.technologies?.join(", ") || "",
      outcome: proj.outcome || "",
      metrics: proj.metrics || ""
    })
  }

  async function onSave(data: any) {
    setSaving(true)
    const payload = {
      ...data,
      id: editingId === 'new' ? undefined : editingId,
      responsibilities: data.responsibilities.split("\n").filter(Boolean),
      technologies: data.technologies.split(",").map((t: string) => t.trim()).filter(Boolean),
    }

    await saveProject(payload)
    setEditingId(null)
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (confirm("Are you sure you want to delete this project?")) {
      await deleteProject(id)
      setProjects(projects.filter((p: any) => p.id !== id))
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-[24px] font-semibold tracking-tight text-[#111827] mb-2" style={{ fontFamily: "var(--font-heading)" }}>Projects</h2>
        <button onClick={() => { reset({}); setEditingId("new"); }} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md">
          Add Project
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="projects">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
              {projects.map((proj: any, index: number) => (
                <Draggable key={proj.id} draggableId={proj.id} index={index}>
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.draggableProps} className="border rounded-xl bg-card p-4 flex gap-4 items-start">
                      <div {...provided.dragHandleProps} className="mt-1 cursor-grab text-[#64748B]">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 6h.01M16 6h.01M8 12h.01M16 12h.01M8 18h.01M16 18h.01"/></svg>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold">{proj.name}</h3>
                            <p className="text-sm text-[#64748B]">{proj.role}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button onClick={() => startEdit(proj)} className="text-sm text-primary font-medium hover:underline">Edit</button>
                            <button onClick={() => handleDelete(proj.id)} className="text-sm text-[#EF4444] font-medium hover:underline flex items-center gap-1">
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
          <div className="bg-card w-full max-w-2xl overflow-y-auto max-h-[90vh] rounded-2xl border shadow-xl p-6">
            <h3 className="text-xl font-bold mb-4">{editingId === 'new' ? 'New Project' : 'Edit Project'}</h3>
            <form onSubmit={handleSubmit(onSave)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Project Name</label><input {...register("name")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
                <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Your Role</label><input {...register("role")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
              </div>
              <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Problem</label><textarea {...register("problem")} rows={2} className="flex w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
              <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Solution</label><textarea {...register("solution")} rows={2} className="flex w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
              <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Responsibilities (One per line)</label><textarea {...register("responsibilities")} rows={3} className="flex w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
              <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Technologies (Comma separated)</label><input {...register("technologies")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Outcome</label><input {...register("outcome")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
                <div><label className="block text-[13px] font-medium text-[#111827] mb-1.5">Metrics</label><input {...register("metrics")} className="flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm mt-1" /></div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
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
