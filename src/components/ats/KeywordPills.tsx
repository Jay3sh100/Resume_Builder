"use client"

import React from "react"
import { Check, X } from "lucide-react"

interface KeywordPillsProps {
  title: string
  keywords: string[]
  isMatched: boolean
}

export function KeywordPills({ title, keywords, isMatched }: KeywordPillsProps) {
  if (keywords.length === 0) return null

  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
        {title}
      </h3>
      <div className="flex flex-wrap gap-2">
        {keywords.map((keyword, index) => (
          <span
            key={index}
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              isMatched
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
            }`}
          >
            {isMatched ? (
              <Check className="w-3.5 h-3.5 mr-1.5" />
            ) : (
              <X className="w-3.5 h-3.5 mr-1.5" />
            )}
            {keyword}
          </span>
        ))}
      </div>
    </div>
  )
}
