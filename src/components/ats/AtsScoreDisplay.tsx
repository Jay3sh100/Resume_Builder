"use client"

import React, { useEffect, useState } from "react"
import { motion } from "framer-motion"

interface AtsScoreDisplayProps {
  score: number
}

export function AtsScoreDisplay({ score }: AtsScoreDisplayProps) {
  const [animatedScore, setAnimatedScore] = useState(0)

  useEffect(() => {
    // Simple animation for the score
    const duration = 1500
    const steps = 60
    const stepTime = duration / steps
    const stepValue = score / steps

    let current = 0
    const timer = setInterval(() => {
      current += stepValue
      if (current >= score) {
        setAnimatedScore(score)
        clearInterval(timer)
      } else {
        setAnimatedScore(Math.round(current))
      }
    }, stepTime)

    return () => clearInterval(timer)
  }, [score])

  const circumference = 2 * Math.PI * 90 // radius = 90
  const strokeDashoffset = circumference - (score / 100) * circumference
  
  let colorClass = "text-green-500"
  if (score < 50) colorClass = "text-red-500"
  else if (score < 80) colorClass = "text-yellow-500"

  return (
    <div className="relative flex items-center justify-center w-64 h-64 mx-auto">
      {/* Background Circle */}
      <svg className="w-full h-full transform -rotate-90">
        <circle
          cx="128"
          cy="128"
          r="90"
          stroke="currentColor"
          strokeWidth="16"
          fill="transparent"
          className="text-gray-200 dark:text-gray-800"
        />
        {/* Progress Circle */}
        <motion.circle
          cx="128"
          cy="128"
          r="90"
          stroke="currentColor"
          strokeWidth="16"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
          className={colorClass}
        />
      </svg>
      {/* Score Text */}
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-5xl font-black tabular-nums tracking-tighter text-gray-900 dark:text-white">
          {animatedScore}
        </span>
        <span className="text-sm font-medium text-gray-500 uppercase tracking-widest mt-1">
          ATS Score
        </span>
      </div>
    </div>
  )
}
