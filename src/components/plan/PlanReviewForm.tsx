"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { applyOptimizationPlan } from "@/app/actions/resume"
import { Loader2, Check, X, ArrowRight, Save, Info } from "lucide-react"

export function PlanReviewForm({ planId, initialPlan, templates }: { planId: string, initialPlan: any, templates: any[] }) {
  const router = useRouter()
  const [plan, setPlan] = useState(initialPlan)
  const [selectedTemplate, setSelectedTemplate] = useState<string>(templates.length > 0 ? templates[0].id : "")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleApply = async () => {
    setIsSubmitting(true)
    setError("")
    try {
      const result = await applyOptimizationPlan(planId, plan, selectedTemplate)
      if (result.error) throw new Error(result.error)
      if (result.resumeId) {
        router.push(`/dashboard/resume/${result.resumeId}`)
      }
    } catch (err: any) {
      setError(err.message || "Failed to apply plan.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Helper to render action badges
  const ActionBadge = ({ action }: { action: string }) => {
    switch (action) {
      case "Keep":
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">KEEP</span>
      case "Rewrite":
      case "Condense":
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">{action.toUpperCase()}</span>
      case "Hide":
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400">HIDE</span>
      case "Reorder":
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">REORDER</span>
      default:
        return null
    }
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Summary Section */}
      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-800/50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Professional Summary</h2>
          <ActionBadge action={plan.summary.action} />
        </div>
        <div className="p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center">
              <Info className="w-3 h-3 mr-1" /> AI Reasoning
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300 bg-blue-50 dark:bg-blue-900/10 p-3 rounded-lg border border-blue-100 dark:border-blue-900/30">
              {plan.summary.reasoning}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Original</p>
              <div className="p-3 bg-gray-50 dark:bg-zinc-800/50 rounded-lg text-sm text-gray-600 dark:text-gray-400 line-through opacity-70">
                {plan.summary.originalText}
              </div>
            </div>
            {plan.summary.proposedText && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 text-blue-600 dark:text-blue-400">Proposed</p>
                <textarea
                  className="w-full p-3 bg-white dark:bg-zinc-900 border border-blue-200 dark:border-blue-900/50 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[100px]"
                  value={plan.summary.proposedText}
                  onChange={(e) => setPlan({...plan, summary: {...plan.summary, proposedText: e.target.value}})}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Experience Section */}
      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-800/50">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Experience Details</h2>
        </div>
        <div className="p-0">
          {plan.experience.map((exp: any, expIndex: number) => (
            <div key={expIndex} className="border-b border-gray-100 dark:border-zinc-800 last:border-0 p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg">{exp.position}</h3>
                  <p className="text-gray-500 text-sm">{exp.company}</p>
                </div>
                <ActionBadge action={exp.action} />
              </div>

              {exp.action !== "Hide" && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Bullet Points Optimization</p>
                  
                  {exp.bullets.map((bullet: any, bIndex: number) => (
                    <div key={bIndex} className="bg-gray-50/50 dark:bg-zinc-800/30 border border-gray-200 dark:border-zinc-800 rounded-xl p-4">
                      <div className="flex justify-between items-center mb-3">
                        <ActionBadge action={bullet.action} />
                        <span className="text-xs text-gray-400">Order: {bullet.suggestedOrder}</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {bullet.action === "Keep" ? bullet.originalText : <s className="opacity-60">{bullet.originalText}</s>}
                        </div>
                        {bullet.proposedText && (
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            <textarea
                              className="w-full p-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg"
                              value={bullet.proposedText}
                              onChange={(e) => {
                                const newPlan = {...plan}
                                newPlan.experience[expIndex].bullets[bIndex].proposedText = e.target.value
                                setPlan(newPlan)
                              }}
                              rows={3}
                            />
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-3 flex items-start">
                        <Info className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                        {bullet.reasoning}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-200 dark:border-zinc-800">
        <div className="flex items-center w-full sm:w-auto">
          <label htmlFor="template" className="mr-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            Apply Template:
          </label>
          <select
            id="template"
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="flex-1 sm:w-64 p-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm"
          >
            <option value="">Default Clean Style</option>
            {templates.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleApply}
          disabled={isSubmitting}
          className="btn-primary w-full sm:w-auto"
        >
          {isSubmitting ? (
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
          ) : (
            <Check className="w-5 h-5 mr-2" />
          )}
          Approve Plan & Generate Resume
        </button>
      </div>
    </div>
  )
}
