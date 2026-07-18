"use client"

import React from "react"
import { AlertCircle, CheckCircle, Zap } from "lucide-react"

interface AtsAnalysisReportProps {
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
}

export function AtsAnalysisReport({ strengths, weaknesses, suggestions }: AtsAnalysisReportProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Strengths */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
        <h3 className="flex items-center text-lg font-bold text-gray-900 dark:text-white mb-4">
          <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
          Strengths
        </h3>
        {strengths.length > 0 ? (
          <ul className="space-y-3">
            {strengths.map((str, i) => (
              <li key={i} className="flex items-start">
                <span className="text-green-500 mr-2 mt-0.5">•</span>
                <span className="text-gray-700 dark:text-gray-300 text-sm">{str}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500 italic">No major strengths identified based on this JD.</p>
        )}
      </div>

      {/* Weaknesses */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
        <h3 className="flex items-center text-lg font-bold text-gray-900 dark:text-white mb-4">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
          Weaknesses
        </h3>
        {weaknesses.length > 0 ? (
          <ul className="space-y-3">
            {weaknesses.map((wk, i) => (
              <li key={i} className="flex items-start">
                <span className="text-red-500 mr-2 mt-0.5">•</span>
                <span className="text-gray-700 dark:text-gray-300 text-sm">{wk}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500 italic">Great job! No major weaknesses found.</p>
        )}
      </div>

      {/* Suggestions */}
      <div className="md:col-span-2 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl p-5 shadow-sm">
        <h3 className="flex items-center text-lg font-bold text-blue-900 dark:text-blue-100 mb-4">
          <Zap className="w-5 h-5 text-blue-500 mr-2" />
          Recommendations for AI Optimization
        </h3>
        {suggestions.length > 0 ? (
          <ul className="space-y-3">
            {suggestions.map((sug, i) => (
              <li key={i} className="flex items-start">
                <span className="text-blue-500 mr-2 mt-0.5">→</span>
                <span className="text-blue-800 dark:text-blue-200 text-sm leading-relaxed">{sug}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-blue-600 dark:text-blue-400 italic">Your resume is well optimized for this role.</p>
        )}
      </div>
    </div>
  )
}
