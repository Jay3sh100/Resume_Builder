"use client"

import React, { useState } from "react"
import { Sparkles, ArrowRight, Loader2 } from "lucide-react"
import { generateOptimizationPlan } from "@/app/actions/resume"
import { useRouter } from "next/navigation"

export function GenerateResumeButton({ jdId }: { jdId: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleGenerate = async () => {
    setLoading(true)
    setError("")
    
    try {
      const result = await generateOptimizationPlan(jdId)
      if (result.error) {
        throw new Error(result.error)
      }
      
      if (result.id) {
        router.push(`/dashboard/plan/${result.id}`)
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate resume.")
      setLoading(false)
    }
  }

  return (
    <div className="w-full">
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="w-full btn-primary py-4 text-base shadow-lg shadow-blue-500/20 group flex items-center justify-center disabled:opacity-75 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin text-white" />
            Analyzing profile... creating Optimization Plan (may take 60s)
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 mr-2 text-blue-200 group-hover:text-white transition-colors" />
            Create AI Optimization Plan
            <ArrowRight className="w-5 h-5 ml-2 text-blue-200 group-hover:text-white transition-colors group-hover:translate-x-1" />
          </>
        )}
      </button>
      {error && (
        <p className="text-sm text-red-500 mt-3 text-center bg-red-50 dark:bg-red-900/20 p-2 rounded">
          {error}
        </p>
      )}
    </div>
  )
}
